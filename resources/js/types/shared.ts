export type SharedProps = {
    name: string;
    locale: 'en' | 'ar' | 'fr';
    direction: 'ltr' | 'rtl';
    locales: Array<'en' | 'ar' | 'fr'>;
    brand: {
        name: string;
        name_ar: string;
        support_email: string;
    };
    auth: {
        user: {
            id: number;
            name: string;
            email: string;
            locale: string;
            roles: string[];
            initials: string;
        } | null;
    };
    activeChild: {
        id: number;
        display_name: string;
        avatar_key: string;
        age_group: string | null;
    } | null;
    cartCount: number;
    flash: {
        success: string | null;
        error: string | null;
    };
    sidebarOpen: boolean;
};

export type CourseCardData = {
    id: number;
    slug: string;
    title: string | null;
    title_ar: string | null;
    subtitle: string | null;
    short_description: string | null;
    thumbnail: string | null;
    is_featured: boolean;
    status: string;
    age_group: {
        code: string;
        name: string;
        min_age: number;
        max_age: number;
    } | null;
    category: { slug: string; name: string } | null;
    lessons_count: number;
    minutes: number;
    price: {
        amount: number;
        currency: string;
        formatted: string;
        compare_at: number | null;
    } | null;
    product_slug: string | null;
};

export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: Array<{ url: string | null; label: string; active: boolean }>;
};

export type FlashBag = {
    success?: string | null;
    error?: string | null;
};
