# 9. Video delivery

## Abstraction

`App\Domain\Media\Contracts\VideoProvider` defines:

- `key()`, `label()`, `securityLevel()` (`none|token|drm`), `isConfigured()`
- `playbackUrl(Video $video, ?int $childId = null)`
- `subtitleTracks(Video $video)`

`App\Domain\Media\VideoManager` resolves the provider from `config('lma.video.provider')`. `YouTubeProvider` is the current implementation; it returns a `youtube-nocookie.com/embed/...` URL when `lma.video.youtube_nocookie` is true.

## Authorisation

A playback URL is issued **only after** `AccessService::ensureLessonAccess()` succeeds. The provider is not an authorization layer — the controller is.

## Honest security statement

> YouTube unlisted is a **prototype** delivery method. The video ID is visible in the embed, the link can be shared, and there are no signed URLs, expiry tokens or DRM. `securityLevel()` returns `none`, and the player UI displays a short warning when that is the active provider.

**Do not treat unlisted video as protection for paid content.** For production, implement a Bunny Stream (or equivalent) provider behind the same interface with signed, short-lived URLs; config placeholders (`BUNNY_STREAM_LIBRARY_ID`, `BUNNY_STREAM_TOKEN_KEY`) already exist.

## Subtitles and attachments

- `SubtitleTrack` rows carry locale, label, URL/path. Signed routes `/media/subtitles/{track}` are used for delivery.
- `LessonAttachment` files are delivered via signed **and authenticated** `/media/attachments/{attachment}` URLs.
- Subtitles in `en`/`fr` are optional interface aids; Arabic narration remains canonical.

## Playback throttling

`POST /learn/lessons/{lesson}/progress` uses the `playback` rate limiter. Progress is recorded server-side by `ProgressService`.
