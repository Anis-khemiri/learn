import { PlayCircle } from 'lucide-react';

export type PlaybackData = {
    provider: string;
    url: string | null;
    security: string;
    subtitles?: Array<{ locale: string; label: string; url: string | null }>;
    ready?: boolean;
};

export function VideoPlayer({
    playback,
    title,
    emptyLabel,
}: {
    playback: PlaybackData | null;
    title?: string | null;
    emptyLabel: string;
}) {
    if (!playback?.url) {
        return (
            <div className="grid aspect-video w-full place-items-center rounded-2xl border-2 border-dashed bg-muted/50 text-center">
                <div className="flex flex-col items-center gap-2 p-6 text-muted-foreground">
                    <PlayCircle className="size-12" aria-hidden="true" />
                    <p className="max-w-sm text-sm font-medium">{emptyLabel}</p>
                </div>
            </div>
        );
    }

    const isEmbed = playback.url.includes('/embed/') || playback.url.includes('player.');

    return (
        <div className="space-y-2">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-lg">
                {isEmbed ? (
                    <iframe
                        src={playback.url}
                        title={title ?? 'Lesson video'}
                        className="absolute inset-0 size-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                    />
                ) : (
                    <video
                        src={playback.url}
                        controls
                        controlsList="nodownload"
                        className="absolute inset-0 size-full"
                    >
                        {playback.subtitles?.map((track) =>
                            track.url ? (
                                <track
                                    key={track.locale}
                                    kind="subtitles"
                                    src={track.url}
                                    srcLang={track.locale}
                                    label={track.label}
                                />
                            ) : null,
                        )}
                    </video>
                )}
            </div>
            {playback.security === 'none' && (
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                    Prototype delivery: this video is hosted on an external provider without
                    DRM or signed URLs. Do not share the link.
                </p>
            )}
        </div>
    );
}
