const PREFIX = 'helpdesk-v2:';

export function read<T>(
    key: string,
    fallback: T
): T {

    try {
        const value = localStorage.getItem(
            PREFIX + key
        );

        return value
            ? JSON.parse(value) as T
            : fallback;

    } catch {
        return fallback;
    }
}

export function write(
    key: string,
    value: unknown
): void {

    try {
        localStorage.setItem(
            PREFIX + key,
            JSON.stringify(value)
        );
    } catch {
        // Trình duyệt không hỗ trợ storage
    }
}

export function normalize(value: string): string {

    return value
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd');
}