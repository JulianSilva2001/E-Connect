export function RegisterShell({
    title,
    subtitle,
    children,
}: {
    title: string;
    subtitle: string;
    children: React.ReactNode;
}) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-neutral-50 py-12">
            <div className="w-full max-w-2xl p-8 space-y-8 bg-white rounded-xl shadow-lg border">
                <div className="text-center">
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900">{title}</h1>
                    <p className="text-muted-foreground mt-2">{subtitle}</p>
                </div>
                {children}
                <div className="text-center pt-2">
                    <p className="text-sm text-muted-foreground">
                        Already have an account?{" "}
                        <a href="/login" className="text-primary hover:underline font-medium">Login</a>
                    </p>
                </div>
            </div>
        </div>
    );
}