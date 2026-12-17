export function env(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing environment variable ${name}`);
    }
    return value;
}

export function optionalEnv(name: string): string | undefined {
    const value = process.env[name];
    return value && value.length > 0 ? value : undefined;
}

export const isProduction = process.env.NODE_ENV === "production";

export const analyticsTimezone = process.env.ANALYTICS_TIMEZONE || "Asia/Kolkata";
