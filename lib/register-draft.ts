export type RegisterAccountDraft = {
    name: string;
    email: string;
    password: string;
    contactNumber: string;
    role: "MENTOR" | "MENTEE";
};

const KEY = "econnect-register-draft";

export function saveRegisterDraft(draft: RegisterAccountDraft) {
    try {
        sessionStorage.setItem(KEY, JSON.stringify(draft));
    } catch {}
}

export function loadRegisterDraft(): RegisterAccountDraft | null {
    try {
        const raw = sessionStorage.getItem(KEY);
        return raw ? (JSON.parse(raw) as RegisterAccountDraft) : null;
    } catch {
        return null;
    }
}

export function clearRegisterDraft() {
    try {
        sessionStorage.removeItem(KEY);
    } catch {}
}