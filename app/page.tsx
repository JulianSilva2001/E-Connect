"use client"

import React from "react"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Users, GraduationCap, ArrowRight, Lightbulb, Quote } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Reveal, CountUp } from "@/components/reveal"

// Numbers from the e-connect 2026 impact post
const STATS: { value?: number; suffix?: string; display?: string; label: string }[] = [
  { value: 100, suffix: "+", label: "Mentees" },
  { value: 40, suffix: "+", label: "Mentors" },
  { display: "1:1", label: "Guidance" },
]

// Draft wording based on your 2026 recap posts. Edit the text if you want it changed.
const JOURNEY = [
  {
    when: "2026",
    title: "Where it all started",
    description: "e-connect began in 2026, bringing ENTC undergraduates and alumni together through meaningful connections.",
    photo: "/photo-3.jpg",
    alt: "The entrance of the Department of Electronic and Telecommunication Engineering",
  },
  {
    when: "2026",
    title: "100+ mentees, 40+ mentors",
    description: "More than a hundred mentees and over forty mentors took part, with one-to-one guidance at the heart of the programme.",
    photo: "/photo-2.jpg",
    alt: "A one-to-one conversation at an ENTC event",
  },
  {
    when: "2026",
    title: "Mentees shared their experience",
    description: "Mentees spoke of clearer career decisions, valuable technical guidance and growing confidence.",
    photo: "/photo-1.jpg",
    alt: "A conversation around a lab table at an ENTC event",
  },
  {
    when: "2027",
    title: "e-connect 2027 is coming",
    description: "Guidance. Growth. Greatness. The next chapter is on its way.",
    photo: "/photo-4.jpg",
    alt: "People talking at an ENTC event",
  },
]

// Anonymous mentee feedback from the 2026 feedback post
const TESTIMONIALS = [
  "An incredible source of support in navigating career decisions, personal challenges, and academic matters.",
  "Helped me discover my strengths, explore career opportunities, and build confidence through valuable technical guidance.",
  "Provided valuable industry insights, introduced me to current technologies, and guided me through practical software design.",
]

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Navigation />

      <main className="flex-1">
        {/* Helper Wrapper for consistency */}
        <div className="bg-background">

          {/* Hero Section */}
          <section className="relative overflow-hidden bg-primary text-primary-foreground py-20 lg:py-32">
            <div className="absolute inset-0 z-0">
              <Image
                src="/entc.jpg"
                alt="ENTC Department"
                fill
                className="object-cover opacity-70 hover:scale-105 transition-transform duration-[60s]"
                priority
              />
              {/* Lighter blue overlay so the department photo shows through (lower the number to show more photo) */}
              <div className="absolute inset-0 bg-primary/60" />
            </div>
            <div className="container mx-auto px-4 relative z-10 text-center">
              <div className="inline-block px-3 py-1 bg-primary-foreground/10 rounded-full text-sm font-medium mb-6 backdrop-blur-sm border border-primary-foreground/20 animate-in fade-in-0 slide-in-from-top-2 duration-700">
                Department of Electronic & Telecommunication Engineering
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold mb-6 tracking-tight leading-tight text-balance animate-in fade-in-0 slide-in-from-bottom-4 duration-700 delay-150">
                ENTC Mentorship <br className="hidden md:block" /> Programme
              </h1>
              <p className="text-lg md:text-xl text-primary-foreground/85 mb-10 max-w-2xl mx-auto leading-relaxed animate-in fade-in-0 slide-in-from-bottom-4 duration-700 delay-300">
                Connecting undergraduates with alumni and industry professionals for career guidance, research mentorship, and professional growth.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center animate-in fade-in-0 slide-in-from-bottom-3 duration-700 delay-500">
                <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold h-12 px-8 text-base shadow-lg shadow-black/10">
                  <Link href="/register">Get Started</Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10 h-12 px-8 text-base">
                  <Link href="/login">Login</Link>
                </Button>
              </div>
            </div>
          </section>

          {/* Numbers Strip */}
          <section className="bg-white border-b">
            <div className="container mx-auto px-4 py-10">
              <div className="grid grid-cols-3 gap-6 max-w-3xl mx-auto text-center">
                {STATS.map((stat, i) => (
                  <Reveal key={stat.label} delay={i * 100}>
                    <div className="text-3xl md:text-5xl font-extrabold text-primary">
                      {stat.value !== undefined ? (
                        <CountUp to={stat.value} suffix={stat.suffix} />
                      ) : (
                        stat.display
                      )}
                    </div>
                    <div className="mt-1 text-sm md:text-base text-muted-foreground font-medium">
                      {stat.label}
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* Simple Overview Section */}
          <section className="py-20 container mx-auto px-4">
            <Reveal className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl font-bold mb-4">Empowering the Next Generation</h2>
              <p className="text-muted-foreground text-lg">
                A structured platform to bridge the gap between academic learning and industry reality.
              </p>
            </Reveal>

            <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              <Reveal delay={0}>
                <FeatureCard
                  icon={<GraduationCap className="w-8 h-8" />}
                  title="For Undergraduates"
                  description="Identify your career path, find research opportunities, and get personalized advice from seniors who have walked the path."
                />
              </Reveal>
              <Reveal delay={150}>
                <FeatureCard
                  icon={<Users className="w-8 h-8" />}
                  title="For Mentors"
                  description="Give back to the department, shape the future of engineering talent, and stay connected with the ENTC community."
                />
              </Reveal>
              <Reveal delay={300}>
                <FeatureCard
                  icon={<Lightbulb className="w-8 h-8" />}
                  title="Knowledge Exchange"
                  description="Facilitate a culture of learning where industry insights and academic innovations meet."
                />
              </Reveal>
            </div>
          </section>

          {/* Our Journey So Far */}
          <section className="py-20 bg-white border-t">
            <div className="container mx-auto px-4">
              <Reveal className="text-center max-w-3xl mx-auto mb-16">
                <h2 className="text-3xl font-bold mb-4">Our Journey So Far</h2>
                <p className="text-muted-foreground text-lg">
                  How the programme has grown, one step at a time.
                </p>
              </Reveal>

              <div className="relative max-w-5xl mx-auto space-y-16 md:space-y-24 md:before:absolute md:before:left-1/2 md:before:top-0 md:before:bottom-0 md:before:w-0.5 md:before:-translate-x-1/2 md:before:bg-primary/20">
                {JOURNEY.map((item, i) => {
                  const textOnLeft = i % 2 === 0
                  return (
                    <Reveal key={`${item.title}-${i}`}>
                      <div className="relative grid md:grid-cols-2 gap-6 md:gap-20 items-center">
                        <span className="hidden md:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-4 w-4 rounded-full bg-primary ring-4 ring-white" />

                        <div className={textOnLeft ? "md:order-1 md:text-right" : "md:order-2 md:text-left"}>
                          <div className="text-sm font-semibold text-primary mb-2">{item.when}</div>
                          <h3 className="text-2xl font-bold text-gray-900 mb-3">{item.title}</h3>
                          <p className="text-gray-500 leading-relaxed">{item.description}</p>
                        </div>

                        <TintedPhoto
                          src={item.photo}
                          alt={item.alt}
                          sizes="(min-width: 768px) 40vw, 90vw"
                          className={`aspect-[4/3] rounded-2xl border shadow-lg ${textOnLeft ? "md:order-2" : "md:order-1"}`}
                        />
                      </div>
                    </Reveal>
                  )
                })}
              </div>

              <p className="mt-16 text-center text-xs text-muted-foreground">
                Photos: ENTC Career Fair 2026 · Snapped by Kaushika
              </p>
            </div>
          </section>

          {/* What Mentees Say */}
          <section className="py-20 bg-background border-t">
            <div className="container mx-auto px-4">
              <Reveal className="text-center max-w-3xl mx-auto mb-14">
                <h2 className="text-3xl font-bold mb-4">What Mentees Say</h2>
                <p className="text-muted-foreground text-lg">
                  Feedback from the e-connect 2026 mentees.
                </p>
              </Reveal>

              <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                {TESTIMONIALS.map((quote, i) => (
                  <Reveal key={i} delay={i * 150}>
                    <div className="h-full bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all hover:-translate-y-1">
                      <Quote className="w-8 h-8 text-primary/30 mb-4" />
                      <p className="text-gray-700 leading-relaxed italic">{quote}</p>
                      <p className="mt-6 text-sm font-semibold text-primary">Anonymous Mentee</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* Final CTA */}
          <section className="bg-muted/30 py-20 border-t">
            <Reveal className="container mx-auto px-4 text-center">
              <div className="inline-block px-3 py-1 mb-4 rounded-full bg-primary/10 text-primary text-sm font-semibold">
                e-connect 2027 · Coming soon
              </div>
              <h2 className="text-3xl font-bold mb-6">Join the Community</h2>
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                Whether you are a student looking for guidance or an alumnus ready to mentor, your journey starts here.
              </p>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 hover:scale-105 hover:shadow-lg"
              >
                Join Now <ArrowRight className="w-5 h-5" />
              </Link>
            </Reveal>
          </section>
        </div>

      </main>

      <Footer />
    </div>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="h-full bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all hover:-translate-y-1">
      <div className="w-14 h-14 bg-primary/5 text-primary rounded-xl flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3 text-gray-900">{title}</h3>
      <p className="text-gray-500 leading-relaxed">{description}</p>
    </div>
  )
}

// A photo that is dimmed, softened and tinted towards the theme blue
function TintedPhoto({
  src,
  alt,
  sizes,
  position = "center",
  className = "",
}: {
  src: string
  alt: string
  sizes: string
  position?: string
  className?: string
}) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        className="object-cover brightness-75 saturate-50"
        style={{ objectPosition: position }}
      />
      <div className="absolute inset-0 bg-primary/40 mix-blend-multiply" />
    </div>
  )
}