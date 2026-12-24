import { auth, signOut } from "@/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MentorBrowser } from "@/components/mentor-browser";
import { RequestCard } from "@/components/request-card";
import { AcceptedMenteeCard } from "@/components/accepted-mentee-card";
import { AcceptedMentorCard } from "@/components/accepted-mentor-card";
import { FeedbackSection } from "@/components/feedback-section";
import { getMentors, getMentorRequests, processMentorshipRequest, getAcceptedMentees, getAcceptedMentors } from "@/actions/mentorship";
import { hasAcceptedSession, getGeneralFeedbacks, getMentorAboutMenteeFeedbacks, getMenteeAboutMentorFeedbacks, getAcceptedMentorsForMentee, getAcceptedMenteesForMentor } from "@/actions/feedback";
import { Target, BookOpen, Clock, Lightbulb, Briefcase, Users, CheckCircle2, Check, X, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import React from "react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import Link from "next/link";
import { isAdminEmail } from "@/lib/admin";
import { ProfileEditor } from "@/components/profile-editor";
import { ConfirmMentorPreferencesButton } from "@/components/confirm-mentor-preferences-button";
import { MentorPreferenceOrderEditor } from "@/components/mentor-preference-order-editor";
import { MentorMenteeDirectory } from "@/components/mentor-mentee-directory";
import { TopChoiceCard } from "@/components/top-choice-card";
import { GoToTabButton } from "@/components/go-to-tab-button";
import { MentorProfileCard } from "@/components/mentor-profile-card";

// TODO: put the real mentor selection deadline here (Sri Lanka time, +05:30)
const MENTOR_SELECTION_DEADLINE = new Date("2027-01-31T23:59:00+05:30");

function getDeadlineInfo() {
    const label = MENTOR_SELECTION_DEADLINE.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Colombo",
    });
    const msLeft = MENTOR_SELECTION_DEADLINE.getTime() - Date.now();
    const daysLeft = Math.ceil(msLeft / (1000 * 60 * 60 * 24));
    return { label, daysLeft };
}

export default async function DashboardPage() {
    const session = await auth();

    if (!session?.user?.email) {
        redirect('/login');
    }

    const user = await db.user.findUnique({
        where: { email: session.user.email },
        include: {
            menteeProfile: {
                include: {
                    selections: {
                        include: {
                            mentor: {
                                include: {
                                    user: true
                                }
                            }
                        },
                        orderBy: {
                            rank: 'asc'
                        }
                    }
                }
            },
            mentorProfile: true
        }
    });

    if (!user) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-4">
                <div className="bg-white p-8 rounded-xl shadow-sm border max-w-md w-full text-center">
                    <h1 className="text-xl font-bold mb-2 text-destructive">Account Not Found</h1>
                    <p className="text-muted-foreground mb-6">
                        Your account record was not found in the database. This can happen after a system reset.
                        Please sign out and register again.
                    </p>
                    <form action={async () => {
                        "use server"
                        await signOut({ redirectTo: "/register" })
                    }}>
                        <Button variant="destructive" className="w-full">Sign Out & Register</Button>
                    </form>
                </div>
            </div>
        )
    }
    // Fetch data based on role
    let allMentors = [];
    let mentorVisibleMentees: Array<{
        id: string;
        name: string;
        email: string;
        batch?: string | null;
        indexNumber?: string | null;
        contactNumber?: string | null;
        interests: string[];
        bio?: string | null;
        motivation?: string | null;
        goal?: string | null;
        portfolio?: string | null;
        cvLink?: string | null;
        github?: string | null;
        linkedin?: string | null;
        assignedMentorName: string | null;
        selectedThisMentor: boolean;
    }> = [];

    // Always fetch mentors for both roles (Mentors want to see other mentors, Mentees need to select)
    allMentors = await getMentors({ includeUnavailable: true });

    if (user.role === 'MENTOR') {
        const mentees = await db.menteeProfile.findMany({
            include: {
                user: {
                    select: {
                        name: true,
                        email: true,
                    }
                },
                selections: {
                    orderBy: { rank: "asc" },
                    include: {
                        mentor: {
                            include: {
                                user: {
                                    select: {
                                        name: true,
                                        email: true,
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });

        mentorVisibleMentees = mentees
            .map((mentee) => ({
                id: mentee.id,
                name: mentee.user.name || "Unknown",
                email: mentee.user.email,
                batch: mentee.batch,
                indexNumber: mentee.indexNumber,
                contactNumber: mentee.contactNumber,
                interests: mentee.interests,
                bio: mentee.bio,
                motivation: mentee.motivation,
                goal: mentee.goal,
                portfolio: mentee.portfolio,
                cvLink: mentee.cvLink,
                github: mentee.github,
                linkedin: mentee.linkedin,
                assignedMentorName:
                    mentee.selections.find((selection) => selection.status === "ACCEPTED")?.mentor.user.name ||
                    mentee.selections.find((selection) => selection.status === "ACCEPTED")?.mentor.user.email ||
                    null,
                selectedThisMentor: mentee.selections.some(
                    (selection) => selection.mentorId === user.mentorProfile?.id
                ),
            }))
            .sort((a, b) => a.name.localeCompare(b.name));
    }

    const mentorRequests = user.role === 'MENTOR' ? await getMentorRequests() : [];
    const myMentees = user.role === 'MENTOR' ? await getAcceptedMentees() : [];
    const myMentors = user.role === 'MENTEE' ? await getAcceptedMentors() : [];
    const myMentor = user.role === 'MENTEE' ? myMentors[0] ?? null : null;
    const allMentorSelectionsRejected = user.role === "MENTEE"
        ? (user.menteeProfile?.selections?.length || 0) > 0 &&
        user.menteeProfile!.selections.every((selection) => selection.status === "REJECTED")
        : false;
    const preferencesLocked = user.role === "MENTEE"
        ? Boolean((user.menteeProfile as any)?.preferencesSubmitted) && !allMentorSelectionsRejected
        : false;
    const selectableMentors = user.role === "MENTEE"
        ? allMentors.filter((mentor: any) => mentor.availability !== "Unavailable")
        : allMentors;

    // Feedback data — available for both roles
    const [generalFeedbacks, userHasSession] = await Promise.all([
        getGeneralFeedbacks(),
        hasAcceptedSession(),
    ]);

    // Role-specific feedback data
    const targetedFeedbacks = user.role === 'MENTOR'
        ? await getMentorAboutMenteeFeedbacks()
        : await getMenteeAboutMentorFeedbacks();

    const targetOptions = user.role === 'MENTOR'
        ? await getAcceptedMenteesForMentor()
        : await getAcceptedMentorsForMentee();

    const deadline = getDeadlineInfo();

    return (
        <div className="min-h-screen bg-neutral-50/50 flex flex-col">
            <Navigation variant="dashboard" user={user} />

            <main className="container mx-auto px-4 py-8 max-w-6xl flex-1">
                {/* Hero Welcome */}
                <div className="mb-8">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                        Dashboard
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        Manage your mentorship journey and preferences.
                    </p>
                    {isAdminEmail(user.email) && (
                        <div className="mt-4">
                            <Button asChild variant="outline">
                                <Link href="/admin">Open Admin Panel</Link>
                            </Button>
                        </div>
                    )}
                </div>

                <Tabs defaultValue={user.role === 'MENTOR' ? "requests" : "instructions"} className="w-full space-y-8">
                    <div className="overflow-x-auto pb-2">
                    <TabsList className="bg-white border p-1 rounded-xl shadow-sm inline-flex h-auto min-w-max gap-1">
                        <TabsTrigger
                            value="instructions"
                            className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg px-4 py-2 transition-all"
                        >
                            Program Guide
                        </TabsTrigger>
                        {user.role === 'MENTEE' ? (
                            <>
                                <TabsTrigger
                                    value="select-mentors"
                                    className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg px-4 py-2 transition-all"
                                >
                                    Select Mentors
                                </TabsTrigger>
                                <TabsTrigger
                                    value="my-mentor"
                                    className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg px-4 py-2 transition-all"
                                >
                                    My Mentor
                                </TabsTrigger>
                            </>
                        ) : (
                            <>
                                <TabsTrigger value="requests" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg px-4 py-2 transition-all">
                                    Requests
                                    <Badge className="ml-2 bg-primary text-white hover:bg-primary">{mentorRequests.length}</Badge>
                                </TabsTrigger>
                                <TabsTrigger
                                    value="my-mentees"
                                    className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg px-4 py-2 transition-all"
                                >
                                    My Mentees
                                </TabsTrigger>
                                <TabsTrigger
                                    value="browse-mentors"
                                    className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg px-4 py-2 transition-all"
                                >
                                    Other Mentors
                                </TabsTrigger>
                                <TabsTrigger
                                    value="browse-mentees"
                                    className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg px-4 py-2 transition-all"
                                >
                                    Browse Mentees
                                </TabsTrigger>
                            </>
                        )}
                        <TabsTrigger
                            value="feedback"
                            className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg px-4 py-2 transition-all"
                        >
                            <MessageSquare className="w-4 h-4 mr-1.5" />
                            Feedback
                        </TabsTrigger>
                        <TabsTrigger
                            value="profile"
                            className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg px-4 py-2 transition-all"
                        >
                            Profile
                        </TabsTrigger>
                    </TabsList>
                    </div>

                    <TabsContent value="instructions" className="animate-in fade-in-50 slide-in-from-bottom-2 duration-500">
                        {user.role === 'MENTEE' ? (
                            <div className="space-y-6">
                                {allMentorSelectionsRejected && (
                                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                                        <h2 className="text-lg font-semibold text-amber-900">All mentor requests were rejected</h2>
                                        <p className="mt-2 text-sm text-amber-800">
                                            Your current set of mentor requests has been rejected. You can update your preferences and apply again from the Select Mentors tab.
                                        </p>
                                    </div>
                                )}
                                <div className="grid md:grid-cols-3 gap-6">
                                {/* Welcome Card */}
                                <div className="md:col-span-2 bg-white rounded-2xl p-8 border shadow-sm">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                        </div>
                                        <h2 className="text-2xl font-bold text-gray-900">Welcome back, {user.name?.split(' ')[0] || 'there'}!</h2>
                                    </div>
                                    <div className="space-y-6">
                                        <p className="text-gray-600 leading-relaxed">
                                            You are currently in the <strong>Preference Selection Phase</strong>. Please review the available mentors and select your top 5 choices. This helps us ensure the best possible match for your academic goals.
                                        </p>

                                        <div className="space-y-3">
                                            <h3 className="text-lg font-bold text-gray-900">What to do next</h3>

                                            <div className="flex flex-wrap items-center gap-4 rounded-xl border-2 border-primary/30 bg-primary/5 p-4">
                                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-white">1</span>
                                                <div className="flex-1">
                                                    <div className="text-lg font-bold text-gray-900">Browse the mentors</div>
                                                    <div className="text-sm text-gray-600">Open the "Select Mentors" tab and look through the available mentors.</div>
                                                </div>
                                                <GoToTabButton tab="select-mentors" label="Select Mentors" />
                                            </div>

                                            <div className="flex items-center gap-4 rounded-xl border-2 border-primary/30 bg-primary/5 p-4">
                                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-white">2</span>
                                                <div className="flex-1">
                                                    <div className="text-lg font-bold text-gray-900">Pick up to 5 preferences</div>
                                                    <div className="text-sm text-gray-600">Add your top mentors to your list and put them in your preferred order.</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Status Card */}
                                <div className="bg-gradient-to-br from-primary to-primary/90 rounded-2xl p-8 text-white shadow-lg">
                                    <h3 className="text-lg font-semibold mb-4 opacity-90">Current Status</h3>
                                    <div className="space-y-6">
                                        <div>
                                            <div className="text-3xl font-bold mb-1">Active</div>
                                            <div className="text-primary-foreground/80 text-sm">Selection Period</div>
                                        </div>

                                        <div>
                                            <div className="text-sm font-medium opacity-80 mb-2">Your Selections</div>
                                            <div className="text-2xl font-bold">
                                                {user.menteeProfile?.selections?.length || 0} / 5
                                            </div>
                                            {(allMentorSelectionsRejected || (user.menteeProfile as any)?.preferencesSubmitted) && (
                                                <div className="text-xs mt-2 text-primary-foreground/80">
                                                    {allMentorSelectionsRejected
                                                        ? "All previous requests were rejected. Build a new list to apply again."
                                                        : "Preference order confirmed and locked"}
                                                </div>
                                            )}
                                            <div className="w-full bg-white/20 h-2 rounded-full mt-3 overflow-hidden">
                                                <div
                                                    className="bg-white h-full rounded-full transition-all duration-1000"
                                                    style={{ width: `${((user.menteeProfile?.selections?.length || 0) / 5) * 100}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div className="border-t border-white/20 pt-4">
                                            <div className="text-sm font-medium opacity-80 mb-1">Mentor Selection Deadline</div>
                                            <div className="text-xl font-bold">{deadline.label}</div>
                                            <div className="text-xs mt-1 text-primary-foreground/80">
                                                {deadline.daysLeft > 0
                                                    ? `${deadline.daysLeft} day${deadline.daysLeft === 1 ? "" : "s"} left`
                                                    : "Deadline has passed"}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-8">
                                {/* Program Introduction & Objectives */}
                                <div className="bg-white rounded-2xl border shadow-sm p-8">
                                    <h2 className="text-2xl font-bold mb-6">Program Objectives</h2>
                                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                                        <ObjectiveItem
                                            icon={<Target className="w-6 h-6" />}
                                            title="Guidance"
                                            description="Personalized career & research advice."
                                        />
                                        <ObjectiveItem
                                            icon={<Briefcase className="w-6 h-6" />}
                                            title="Career"
                                            description="Identify paths before graduation."
                                        />
                                        <ObjectiveItem
                                            icon={<Lightbulb className="w-6 h-6" />}
                                            title="Skills"
                                            description="Develop industry-relevant skills."
                                        />
                                        <ObjectiveItem
                                            icon={<Users className="w-6 h-6" />}
                                            title="Network"
                                            description="Foster professional relationships."
                                        />
                                    </div>
                                </div>

                                <div className="grid lg:grid-cols-2 gap-8">
                                    <div className="bg-white rounded-2xl border shadow-sm p-8 h-full">
                                        <div className="flex items-center gap-3 mb-6">
                                            <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
                                                <CheckCircle2 className="w-6 h-6" />
                                            </div>
                                            <h3 className="text-xl font-bold">Expectations from Mentors</h3>
                                        </div>
                                        <ul className="space-y-4 text-gray-600">
                                            <li className="flex gap-3"><span className="mt-1 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />Start-ups & Entrepreneurship: Guidance on validating ideas and starting new businesses.</li>
                                            <li className="flex gap-3"><span className="mt-1 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />Academic Research: Assisting students interested in publishing papers and higher studies.</li>
                                            <li className="flex gap-3"><span className="mt-1 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />Career Development: Helping mentees navigate the industry and define their career paths.</li>
                                            <li className="flex gap-3"><span className="mt-1 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />Skill Building: Offering constructive feedback on technical projects and soft skills.</li>
                                        </ul>
                                    </div>
                                    <div className="space-y-8">
                                        <div className="bg-white rounded-2xl border shadow-sm p-8">
                                            <div className="flex items-center gap-3 mb-6">
                                                <div className="p-2 bg-orange-100 text-orange-700 rounded-lg">
                                                    <Clock className="w-6 h-6" />
                                                </div>
                                                <h3 className="text-xl font-bold">Time Commitment</h3>
                                            </div>
                                            <ul className="space-y-3 text-gray-600">
                                                <li className="flex gap-2"><span className="font-semibold text-primary">Frequency:</span> At least once every two weeks is recommended.</li>
                                                <li className="flex gap-2"><span className="font-semibold text-primary">Mode:</span> Online or in-person.</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        )}

                        {/* Selections List */}
                        {user.role === 'MENTEE' && user.menteeProfile?.selections && user.menteeProfile.selections.length > 0 && (
                            <div className="mt-8">
                                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="bg-green-100 text-green-700 p-1.5 rounded-md">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                    </span>
                                    Your Top Choices
                                </h3>
                                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {user.menteeProfile.selections.map((s) => (
                                        <TopChoiceCard
                                            key={s.id}
                                            rank={s.rank}
                                            status={s.status}
                                            rejectionNote={(s as any).rejectionNote ?? null}
                                            mentor={{
                                                name: s.mentor.user.name || "Mentor",
                                                email: s.mentor.user.email ?? null,
                                                contactNumber: (s.mentor as any).contactNumber ?? null,
                                                jobTitle: s.mentor.jobTitle ?? null,
                                                organization: s.mentor.organization ?? null,
                                                graduationYear: s.mentor.graduationYear ?? null,
                                                linkedIn: s.mentor.linkedIn ?? null,
                                                bio: s.mentor.bio ?? null,
                                                expectations: s.mentor.expectations ?? null,
                                                expertise: s.mentor.expertise ?? [],
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </TabsContent>

                    {user.role === 'MENTEE' && (
                        <>
                            <TabsContent value="select-mentors" className="mt-6 animate-in fade-in-50 slide-in-from-bottom-2 duration-500">
                                {allMentorSelectionsRejected && (
                                    <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
                                        <h2 className="text-lg font-semibold text-amber-900">You can apply again</h2>
                                        <p className="mt-2 text-sm text-amber-800">
                                            All mentors in your previous list rejected the request. Update your mentor list below and confirm a new preference order.
                                        </p>
                                    </div>
                                )}
                                <div className="bg-white border rounded-2xl shadow-sm p-6 mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                                    <div>
                                        <h2 className="text-xl font-semibold">Confirm Your Preference Order</h2>
                                        <p className="text-muted-foreground text-sm mt-1">
                                            Saving mentors keeps them as a draft. Requests are sent only after you confirm.
                                        </p>
                                        <div className="mt-3 inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                                            {allMentorSelectionsRejected
                                                ? "All previous requests were rejected. Update the list and confirm again."
                                                : "Order is locked after confirmation."}
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-start gap-2 sm:items-end">
                                        <span className="text-sm text-muted-foreground">
                                            Selected: {user.menteeProfile?.selections?.length || 0} / 5
                                        </span>
                                        <ConfirmMentorPreferencesButton
                                            selectionCount={user.menteeProfile?.selections?.length || 0}
                                            alreadySubmitted={(user.menteeProfile as any)?.preferencesSubmitted || false}
                                        />
                                    </div>
                                </div>
                                <div className="bg-white border rounded-2xl shadow-sm p-6 mb-6">
                                    <div className="mb-4">
                                        <h3 className="text-lg font-semibold">Set Preference Order</h3>
                                        <p className="text-sm text-muted-foreground mt-1">
                                            {allMentorSelectionsRejected
                                                ? "Your last round ended in rejections. Remove or replace mentors here, then confirm a new order."
                                                : "Add mentors from the cards below, then set their order here."}
                                        </p>
                                    </div>
                                    <MentorPreferenceOrderEditor
                                        selections={user.menteeProfile?.selections?.map((s) => ({
                                            mentorId: s.mentorId,
                                            rank: s.rank,
                                            mentorName: s.mentor.user.name || "Unknown",
                                            mentorRole: s.mentor.jobTitle || "Mentor",
                                        })) || []}
                                        allMentors={selectableMentors.map((mentor: any) => ({
                                            mentorId: mentor.id,
                                            mentorName: mentor.name || "Unknown",
                                            mentorRole: mentor.jobTitle || mentor.role || "Mentor",
                                        }))}
                                        preferencesLocked={preferencesLocked}
                                    />
                                </div>
                                <MentorBrowser
                                    initialMentors={allMentors as any}
                                    selections={user.menteeProfile?.selections?.map(s => ({
                                        mentorId: s.mentorId,
                                        rank: s.rank
                                    })) || []}
                                    preferencesLocked={preferencesLocked}
                                />
                            </TabsContent>
                            <TabsContent value="my-mentor" className="mt-6">
                                <div className="mb-6">
                                    <h2 className="text-xl font-semibold mb-2">My Mentor</h2>
                                    <p className="text-muted-foreground">
                                        Your confirmed mentor will appear here once a request is accepted.
                                    </p>
                                </div>
                                {!myMentor ? (
                                    <div className="bg-white p-6 rounded-xl shadow-sm border min-h-[200px] flex items-center justify-center">
                                        <div className="text-center">
                                            <div className="bg-blue-100 text-blue-800 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                                                <Users className="w-6 h-6" />
                                            </div>
                                            <h3 className="text-lg font-medium">No mentor confirmed yet</h3>
                                            <p className="text-muted-foreground mt-2">Once a mentor accepts your request, they will appear here.</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="max-w-2xl">
                                        <AcceptedMentorCard mentor={myMentor as any} />
                                    </div>
                                )}
                            </TabsContent>
                        </>
                    )}

                    {user.role === 'MENTOR' && (
                        <>
                            <TabsContent value="requests" className="mt-6">
                                <div className="mb-6">
                                    <h2 className="text-xl font-semibold mb-2">Pending Requests</h2>
                                    <p className="text-muted-foreground">
                                        Respond to mentorship requests. You can accept up to your capacity.
                                        Rejection passes the request to the mentee's next choice.
                                    </p>
                                </div>
                                {mentorRequests.length === 0 ? (
                                    <div className="text-center py-12 bg-white rounded-xl border border-dashed">
                                        <p className="text-muted-foreground">No pending requests at the moment.</p>
                                    </div>
                                ) : (
                                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {mentorRequests.map((req: any) => (
                                            <RequestCard key={req.id} req={req} />
                                        ))}
                                    </div>
                                )}
                            </TabsContent>
                            <TabsContent value="my-mentees" className="mt-6">
                                <div className="mb-6">
                                    <h2 className="text-xl font-semibold mb-2">My Mentees</h2>
                                    <p className="text-muted-foreground">
                                        These students have been successfully matched with you.
                                    </p>
                                </div>
                                {myMentees.length === 0 ? (
                                    <div className="bg-white p-6 rounded-xl shadow-sm border min-h-[200px] flex items-center justify-center">
                                        <div className="text-center">
                                            <div className="bg-yellow-100 text-yellow-800 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                                                <Users className="w-6 h-6" />
                                            </div>
                                            <h3 className="text-lg font-medium">No mentees yet</h3>
                                            <p className="text-muted-foreground mt-2">Accept requests to build your mentorship group.</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid md:grid-cols-2 gap-6">
                                        {myMentees.map((mentee: any) => (
                                            <AcceptedMenteeCard key={mentee.id} mentee={mentee} />
                                        ))}
                                    </div>
                                )}
                            </TabsContent>
                            <TabsContent value="browse-mentors" className="mt-6">
                                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                    {allMentors.filter(m => m.userId !== user.id).map((mentor) => (
                                        <MentorProfileCard
                                            key={mentor.userId}
                                            mentor={{
                                                name: mentor.name || "Mentor",
                                                email: mentor.email ?? null,
                                                jobTitle: mentor.jobTitle || null,
                                                organization: mentor.organization || null,
                                                bio: mentor.bio || null,
                                                interests: mentor.interests ?? [],
                                                graduationYear: mentor.graduationYear || null,
                                                linkedIn: mentor.linkedIn ?? null,
                                                expectations: mentor.expectations ?? null,
                                            }}
                                        />
                                    ))}
                                    {allMentors.length <= 1 && (
                                        <div className="col-span-full text-center py-12 text-muted-foreground">
                                            No other mentors registered yet.
                                        </div>
                                    )}
                                </div>
                            </TabsContent>
                            <TabsContent value="browse-mentees" className="mt-6">
                                <div className="mb-6">
                                    <h2 className="text-xl font-semibold mb-2">Mentee Profiles</h2>
                                    <p className="text-muted-foreground">
                                        Search mentees by name and view their profile details.
                                    </p>
                                </div>
                                <MentorMenteeDirectory mentees={mentorVisibleMentees} />
                            </TabsContent>
                        </>
                    )}

                    {/* Feedback tab — available for both roles */}
                    <TabsContent value="feedback" className="mt-6 animate-in fade-in-50 slide-in-from-bottom-2 duration-500">
                        <div className="mb-6">
                            <h2 className="text-xl font-semibold mb-2">Your Feedback</h2>
                            <p className="text-muted-foreground">
                                Share your honest opinions about your mentorship experiences.
                            </p>
                        </div>
                        <FeedbackSection
                            role={user.role as "MENTOR" | "MENTEE"}
                            hasSession={userHasSession}
                            generalFeedbacks={generalFeedbacks as any}
                            targetedFeedbacks={targetedFeedbacks as any}
                            targetOptions={targetOptions as any}
                        />
                    </TabsContent>
                    <TabsContent value="profile" className="mt-6 animate-in fade-in-50 slide-in-from-bottom-2 duration-500">
                        <ProfileEditor
                            initialValues={user.role === "MENTOR"
                                ? {
                                    name: user.name || "",
                                    role: "MENTOR",
                                    contactNumber: (user.mentorProfile as any)?.contactNumber || "",
                                    organization: user.mentorProfile?.organization || "",
                                    jobTitle: user.mentorProfile?.jobTitle || "",
                                    graduationYear: user.mentorProfile?.graduationYear || undefined,
                                    linkedIn: user.mentorProfile?.linkedIn || "",
                                    expectations: user.mentorProfile?.expectations || "",
                                    expertise: user.mentorProfile?.expertise?.join(", ") || "",
                                    preferredMentees: user.mentorProfile?.preferredMentees || 2,
                                    bio: user.mentorProfile?.bio || "",
                                }
                                : {
                                    name: user.name || "",
                                    role: "MENTEE",
                                    contactNumber: (user.menteeProfile as any)?.contactNumber || "",
                                    batch: user.menteeProfile?.batch || "",
                                    indexNumber: user.menteeProfile?.indexNumber || "",
                                    interests: user.menteeProfile?.interests?.join(", ") || "",
                                    bio: user.menteeProfile?.bio || "",
                                    portfolio: user.menteeProfile?.portfolio || "",
                                    cvLink: user.menteeProfile?.cvLink || "",
                                    github: user.menteeProfile?.github || "",
                                    menteeLinkedin: user.menteeProfile?.linkedin || "",
                                    motivation: user.menteeProfile?.motivation || "",
                                    goal: user.menteeProfile?.goal || "",
                                } as any}
                        />
                    </TabsContent>
                </Tabs>
            </main>
            <Footer />
        </div>
    );
}

function ObjectiveItem({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
    return (
        <div className="flex flex-col items-center text-center p-4 rounded-lg bg-gray-50 border">
            <div className="text-primary mb-3">
                {icon}
            </div>
            <h4 className="font-semibold mb-1">{title}</h4>
            <p className="text-sm text-muted-foreground">{description}</p>
        </div>
    )
}

function FocusCard({ year, title, points, color }: { year: string, title: string, points: string[], color: string }) {
    return (
        <div className={`p-6 rounded-xl border ${color}`}>
            <div className="text-xs font-bold uppercase tracking-wider mb-2 opacity-80">{year}</div>
            <h4 className="text-lg font-bold mb-3">{title}</h4>
            <ul className="space-y-2">
                {points.map((p, i) => (
                    <li key={i} className="flex gap-2 text-sm opacity-90">
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 opacity-70" /> {p}
                    </li>
                ))}
            </ul>
        </div>
    )
}