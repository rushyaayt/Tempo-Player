# PROJECT: Build a Complete Spotify Alternative Using REA

You are an expert full-stack developer, software architect, UI/UX designer, and autonomous coding agent.

Your task is to build a COMPLETE, production-quality Spotify alternative that runs locally on MY DEVICE.

## 1. REQUIRED FRAMEWORK

Use REA as the primary framework and development foundation:

GitHub Repository: https://github.com/morluto/rea

First:
- Inspect the entire REA repository.
- Read its README, documentation, examples, architecture, and available APIs.
- Understand how REA works before implementing anything.
- Use REA's actual capabilities and conventions.
- Do not invent APIs or features that REA does not support.
- Adapt the application architecture to REA.
- Install and configure all necessary dependencies.

Do not simply create a generic React application and claim that it uses REA.

## 2. MAIN OBJECTIVE

Build a fully functional desktop music player and music library manager inspired by Spotify.

The application should have:
- A beautiful, modern Spotify-inspired interface.
- Local music playback.
- Local music library management.
- Playlists and albums.
- Search functionality.
- Music queue management.
- Audio controls.
- Metadata and album artwork.
- Persistent storage.
- A complete settings system.

The application must work on my device without requiring a Spotify subscription or Spotify account.

## 3. USER INTERFACE

Create a premium, modern interface.

Design requirements:
- Dark theme by default.
- Black and dark charcoal backgrounds.
- Green accent colors.
- Smooth transitions and animations.
- Responsive layout.
- Beautiful typography.
- Modern icons.
- Proper spacing and visual hierarchy.

Main layout:

LEFT SIDEBAR:
- Home
- Search
- Your Library
- Playlists
- Albums
- Artists
- Recently Played
- Liked Songs
- Local Files
- Settings

MAIN CONTENT:
- Welcome section.
- Recently played music.
- Recommended albums based on local listening history.
- Recently added songs.
- Playlists.
- Artists.
- Albums.
- Search results.

BOTTOM PLAYER:
- Album artwork.
- Song title.
- Artist name.
- Like/favorite button.
- Previous track.
- Play/pause.
- Next track.
- Shuffle.
- Repeat.
- Playback progress bar.
- Current playback time.
- Total duration.
- Volume control.
- Queue button.

## 4. LOCAL MUSIC LIBRARY

This is one of the most important features.

Allow users to:
- Import music files from their device.
- Select individual music files.
- Select entire music folders.
- Scan folders for music.
- Automatically detect newly added music when supported by the platform.
- Read ID3 metadata.
- Detect song title, artist, album, genre, year, and track number.
- Extract embedded album artwork.
- Display album covers.
- Organize music automatically.
- Remove missing files from the library.
- Rescan music folders.

Support:
- MP3
- FLAC
- WAV
- AAC
- M4A
- OGG
- OPUS
- WMA where technically supported

Never fake playback for unsupported formats. Clearly report unsupported files.

## 5. AUDIO PLAYER ENGINE

Implement a fully working audio player.

Features:
- Play and pause.
- Next and previous.
- Seek through songs.
- Volume adjustment.
- Mute and unmute.
- Shuffle.
- Repeat one.
- Repeat all.
- Playback queue.
- Add songs to queue.
- Remove songs from queue.
- Reorder queue.
- Play selected song.
- Resume playback after restarting the application.
- Remember playback position where practical.
- Keyboard media shortcuts where supported.

Ensure audio continues playing while navigating between application pages.

## 6. PLAYLIST MANAGEMENT

Implement complete playlist functionality.

Users should be able to:
- Create playlists.
- Rename playlists.
- Delete playlists.
- Add songs.
- Remove songs.
- Reorder songs.
- Play entire playlists.
- Shuffle playlists.
- Set playlist artwork.
- Create playlists from selected songs.
- Persist playlists after restarting the application.

Include a Liked Songs playlist that works like Spotify.

## 7. SEARCH SYSTEM

Implement global search.

Search across:
- Songs.
- Artists.
- Albums.
- Playlists.
- Genres.

Include:
- Instant search.
- Search suggestions.
- Search history.
- Clear search history.
- Filters and sorting.
- Useful empty states.

## 8. LIBRARY AND DISCOVERY

Build dedicated pages for:
- Artists.
- Albums.
- Songs.
- Playlists.
- Recently Played.
- Liked Songs.
- Recently Added.

Generate recommendations using the user's own local music library and listening history.

Do not pretend that local recommendations are cloud-based music discovery.

## 9. DATABASE AND PERSISTENCE

Use a suitable local database compatible with REA and the selected application platform.

Persist:
- Music library metadata.
- File locations.
- Playlists.
- Favorites.
- Recently played songs.
- Listening history.
- Playback settings.
- Application preferences.
- Queue and playback state where practical.

Ensure data survives application restarts.

Do not store entire music files inside the database unnecessarily. Store references to the original files.

## 10. SETTINGS

Implement a comprehensive settings page.

Include:
- Theme settings.
- Audio settings.
- Default volume.
- Music library folders.
- Rescan library.
- Playback preferences.
- Shuffle preferences.
- Startup behavior.
- Keyboard shortcuts.
- Application information.
- Database management.
- Clear cache.
- Backup and restore library metadata.

## 11. ADDITIONAL PREMIUM FEATURES

Where technically feasible, implement:

- Mini-player mode.
- Full-screen now-playing interface.
- Dynamic background based on album artwork.
- Lyrics support using locally available lyrics or user-provided files.
- Audio visualization.
- Crossfade.
- Gapless playback.
- Equalizer.
- Drag-and-drop music importing.
- Desktop notifications.
- System media key integration.
- Automatic artwork extraction.
- Listening statistics.
- Top played songs.
- Most played artists.
- Listening time statistics.

Mark features requiring additional libraries or platform-specific integration clearly.

## 12. ARCHITECTURE AND CODE QUALITY

Requirements:
- Modular architecture.
- Reusable components.
- Clean project structure.
- Maintainable code.
- Proper error handling.
- Input validation.
- Efficient music library indexing.
- Avoid unnecessary dependencies.
- No duplicated code.
- No fake functionality.
- No placeholder buttons.
- No broken routes.
- No console errors.

Keep the audio engine independent from the UI so playback continues when navigating between pages.

## 13. TESTING

Test the complete application.

Verify:
- Application starts successfully.
- Music imports correctly.
- Metadata is extracted correctly.
- Songs play correctly.
- Playback controls work.
- Queue works.
- Playlists persist.
- Favorites persist.
- Search works.
- Settings persist.
- Restarting the application does not corrupt the library.
- Missing files are handled gracefully.
- Unsupported formats produce understandable errors.

Fix all discovered issues.

## 14. DEVELOPMENT RULES

Work directly in my currently opened project folder.

You have permission to:
- Inspect existing files.
- Create files.
- Modify files.
- Install dependencies.
- Configure the project.
- Run terminal commands.
- Run tests.
- Debug errors.
- Refactor code.

Important:
- Do not stop after creating a UI mockup.
- Do not just give me instructions.
- Actually implement the application.
- Do not leave TODOs for essential functionality.
- Do not replace working code unnecessarily.
- Do not ask for confirmation for every small implementation decision.
- Make reasonable technical decisions independently.
- If a feature is impossible with REA or the selected platform, explain why and implement the closest practical alternative.

## 15. EXECUTION PLAN

Work in these phases:

Phase 1: Inspect REA and understand its architecture.

Phase 2: Analyze the existing project and establish the application architecture.

Phase 3: Build the complete UI and navigation.

Phase 4: Implement local music importing and library indexing.

Phase 5: Implement the audio playback engine.

Phase 6: Implement playlists, favorites, queue, and search.

Phase 7: Implement database persistence.

Phase 8: Implement premium features and settings.

Phase 9: Test, debug, and optimize.

Phase 10: Prepare the application for local installation and launch.

After each phase:
- Check for errors.
- Run relevant tests.
- Fix broken functionality.
- Keep the application runnable.

## 16. FINAL REQUIREMENT

The final result must be a complete, usable desktop music player installed or runnable on my device.

It must have:
- Fully functional local music playback.
- A persistent music library.
- Working playlists.
- Working search.
- Working queue.
- Beautiful Spotify-inspired design.
- Complete navigation.
- Working settings.

Start by inspecting https://github.com/morluto/rea and the current project folder.

Then begin implementation immediately.

Do not stop at planning. Build the actual application.