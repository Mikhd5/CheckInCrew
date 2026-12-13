import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const html = read('index.html');
const app = read('app.js');
const css = read('styles.css');
const sw = read('sw.js');
const manifest = JSON.parse(read('manifest.webmanifest'));
const privacy = read('privacy.html');
const terms = read('terms.html');
const schema = read('supabase/schema.sql');
const supabaseGuide = read('supabase/README.md');
const oauthGuide = read('supabase/OAUTH_SETUP.md');
const oauthProfileMigration = read('supabase/migrations/20261213_oauth_profile_names.sql');
const storyCommunityMigration = read('supabase/migrations/20261213_story_community_feed.sql');
const supabaseConfig = read('supabase-config.js');

const ids = [...html.matchAll(/\sid=["']([^"']+)["']/g)].map((match) => match[1]);
assert.equal(new Set(ids).size, ids.length, 'HTML contains duplicate IDs');

const idSet = new Set(ids);
const bindStart = app.indexOf('function bindEvents()');
const bindEnd = app.indexOf('function initServiceWorker()');
assert.ok(bindStart >= 0 && bindEnd > bindStart, 'Could not locate event binding section');
const bindCode = app.slice(bindStart, bindEnd);
const boundIds = [...bindCode.matchAll(/\$\(['"]#([A-Za-z][A-Za-z0-9_-]*)['"]\)/g)].map((match) => match[1]);
const missingBoundIds = [...new Set(boundIds)].filter((id) => !idSet.has(id));
assert.deepEqual(missingBoundIds, [], 'Static event bindings reference missing HTML IDs');

const staticButtons = [...html.matchAll(/<button\b([^>]*)>/gi)].map((match) => match[1]);
const unmanagedButtons = staticButtons.filter((attributes) => !/(data-page=|data-action=|data-game=|data-minutes=|data-filter=|data-close-dialog|data-theme-choice=|data-memory-index=|type=["']submit["']|\bid=)/.test(attributes));
assert.deepEqual(unmanagedButtons, [], 'Every static button must be routed to an event handler or form submission');
const staticButtonIds = staticButtons.filter((attributes) => !/data-action=/.test(attributes)).map((attributes) => (attributes.match(/\bid=["']([^"']+)["']/) || [])[1]).filter(Boolean);
assert.deepEqual(staticButtonIds.filter((id) => !boundIds.includes(id)), [], 'Every ID-based button must have an explicit event binding');


const pages = [...html.matchAll(/data-page=["']([^"']+)["']/g)].map((match) => match[1]);
for (const page of new Set(pages)) {
  assert.ok(idSet.has('page-' + page), 'Navigation points to missing page: ' + page);
}

const actionCases = new Set([...app.matchAll(/case ['"]([^'"]+)['"]\s*:/g)].map((match) => match[1]));
const staticActions = [...html.matchAll(/data-action=["']([^"'{}]+)["']/g)].map((match) => match[1]);
for (const action of new Set(staticActions)) {
  assert.ok(actionCases.has(action), 'Static HTML action has no handler: ' + action);
}

assert.match(html, /name=["']viewport["'][^>]*viewport-fit=cover/, 'Missing iOS safe-area viewport configuration');
assert.match(html, /class=["']skip-link["']/, 'Missing keyboard skip link');
assert.match(html, /aria-live=["']polite["']/, 'Missing live feedback region');
assert.match(app, /navigator\.serviceWorker\.register\(['"]\/sw\.js['"]\)/, 'Service worker is not registered');
assert.match(css, /prefers-reduced-motion:reduce/, 'Reduced-motion preference is not respected');

const themeNames = ['midnight','aurora','daylight','rose','ocean','forest'];
const themeChoices = [...html.matchAll(/data-theme-choice=["']([^"']+)["']/g)].map((match) => match[1]);
assert.deepEqual(themeChoices, themeNames, 'Settings must expose all six visual themes in the expected order');
for (const theme of themeNames) {
  if (theme === 'midnight') continue;
  assert.ok(css.includes('body[data-theme="' + theme + '"]'), 'Missing complete theme styling: ' + theme);
}
assert.match(app, /data-theme-choice/, 'Theme gallery has no interaction handler');
assert.match(app, /document\.querySelectorAll\('\[data-theme-choice\]'\)\.forEach/, 'Theme gallery must use the multi-element selector helper');
assert.match(app, /function renderTask\(name, targetSelector, task\)/, 'Render tasks must fail independently');
assert.match(app, /renderTask\('explore','#page-explore',renderExplore\)/, 'Explore rendering must be isolated');
assert.match(app, /renderTask\('profile','#page-profile',renderProfile\)/, 'Profile rendering must be isolated');
assert.doesNotMatch(app, /\$\('\[data-theme-choice\]'\)\.forEach/, 'Single-element selector must not be used as an array');
assert.match(app, /\['midnight','aurora','daylight','rose','ocean','forest'\]\.includes\(parsed\.settings\.theme\)/, 'Stored themes must survive reloads');
assert.match(app, /button\.dataset\.themeChoice===state\.settings\.theme/, 'Theme selection state is not reflected in the gallery');

const weeklyMissionIds = ['weeklyMission','weeklyGoalNumber','weeklyMissionCopy','weeklyMissionRing','weeklyRingValue','weeklyMissionDays','weeklyGoalSelect'];
for (const id of weeklyMissionIds) assert.ok(idSet.has(id), 'Weekly quest is missing element: ' + id);
assert.match(app, /function renderWeeklyMission\(\)/, 'Weekly mission renderer is missing');
assert.match(app, /series\.filter\(function\(day\)\{return day\.count>0;\}\)\.length/, 'Weekly mission must count distinct active days, not individual check-ins');
assert.match(app, /parsed\.settings\.weeklyGoal=Math\.min\(7,Math\.max\(3,Number\(parsed\.settings\.weeklyGoal\)\|\|4\)\)/, 'Stored weekly goals must be validated');
assert.match(app, /weeklyGoalSelect'\)\.addEventListener\('change'/, 'Weekly goal control must be interactive');
assert.deepEqual([...html.matchAll(/<option value="([3-7])" data-i18n="goal[3-7]Days"/g)].map((match) => Number(match[1])), [3,4,5,6,7], 'Weekly goal choices must cover 3 to 7 days');
assert.equal((app.match(/\{ id:'explore-/g) || []).length, 10, 'Explore must provide ten curated challenge templates');
assert.match(app, /titleUk:/, 'Challenge content should support Ukrainian localization');
assert.match(app, /item\.titleUk/, 'Explore search must include localized challenge names');
assert.match(css, /\.weekly-mission-ring/, 'Weekly mission needs its visual progress ring');

for (const id of ['crewCheersHeading','crewCheersCount','crewCheersFeed']) assert.ok(idSet.has(id), 'Crew Cheers is missing element: ' + id);
for (const id of ['storiesRail','storyCreateDialog','storyForm','storyPhotoInput','storyViewDialog','storyProgress','storyCheerButton','storyDeleteButton']) assert.ok(idSet.has(id), 'Stories is missing element: ' + id);
assert.match(app, /function openStoryDatabase\(\)/, 'IndexedDB story media storage is missing');
assert.match(app, /indexedDB\.open\(STORY_DB_NAME,1\)/, 'Story media database is not opened');
assert.match(app, /function groupedStories\(stories\)/, 'Story groups by author are missing');
assert.match(app, /function openStoryForUser\(authorId\)/, 'Story playback entry point is missing');
assert.match(app, /STORY_DURATION_MS = 6500/, 'Stories need an automatic playback duration');
assert.match(app, /Number\(story\.createdAt\)>cutoff/, 'Stories must expire after 24 hours');
assert.match(app, /STORY_MAX_DAILY_POSTS = 10/, 'Story publishing rate limit is missing');
assert.match(app, /function compressStoryImage\(file\)/, 'Story image compression is missing');
assert.match(app, /case 'story-cheer':sendStoryCheer\(\);break;/, 'Story cheer action is missing');
assert.match(app, /case 'confirm-delete-story':deleteStory\(id\);break;/, 'Story delete confirmation action is missing');
assert.match(css, /\.story-progress-segment/, 'Story playback progress indicators are missing');
assert.match(css, /\.story-bubble\.is-unseen/, 'Unseen stories need a visible ring state');
assert.match(app, /function markStorySeen\(storyId\)/, 'Story view history is missing');
assert.match(app, /state\.cheerHistory\.some\(function \(item\)/, 'One-per-day Cheer history is not durable');
assert.match(app, /state\.cheerHistory\.unshift\(cheer\)/, 'Sent Cheer history is not persisted separately');
assert.match(app, /case 'story-camera':\$\('#storyPhotoInput'\)\.click\(\);break;/, 'Direct camera action is missing');
assert.match(app, /case 'story-library':\$\('#storyLibraryInput'\)\.click\(\);break;/, 'Photo library action is missing');
assert.match(html, /capture=["']environment["']/, 'Camera input should request the rear camera where supported');
assert.match(app, /STORY_MAX_UPLOAD_BYTES = 15 \* 1024 \* 1024/, 'Story upload size limit is missing');
const storyCleanupFunction = read('supabase/functions/cleanup-expired-stories/index.ts');
const storyDeleteFunction = read('supabase/functions/delete-story/index.ts');
assert.match(storyCleanupFunction, /storage[\s\S]*?from\("crew-stories"\)[\s\S]*?remove\(paths\)/, 'Expired Story media must be deleted through the Supabase Storage API');
assert.match(storyCleanupFunction, /finalize_expired_story_cleanup/, 'Expired Story metadata must be finalized after media removal');
assert.match(storyDeleteFunction, /auth\.getUser\(\)/, 'Story deletion must verify the caller');
assert.match(storyDeleteFunction, /APP_ORIGINS/, 'Story deletion must support a production CORS allowlist');
assert.match(storyDeleteFunction, /allowedOrigins\.size === 0/, 'Story deletion must retain a development CORS fallback');
assert.match(storyDeleteFunction, /storage[\s\S]*?from\("crew-stories"\)[\s\S]*?remove\(\[story\.storage_path\]\)/, 'Manual Story deletion must use the Supabase Storage API');
assert.match(storyDeleteFunction, /story\.author_id !== user\.id/, 'Members must not delete another author’s Story');
assert.doesNotMatch(schema, /delete\s+from\s+storage\.objects/i, 'SQL must not delete Storage objects directly');
assert.doesNotMatch(storyCleanupFunction, /from\(["']storage\.objects["']\)/, 'Cleanup must use Storage API, not Data API queries to internal Storage tables');
assert.doesNotMatch(storyDeleteFunction, /from\(["']storage\.objects["']\)/, 'Story deletion must use Storage API, not Data API queries to internal Storage tables');
assert.match(storyCleanupFunction, /CRON_SECRET/, 'Expired Story cleanup endpoint must require a private cron secret');
assert.match(storyCleanupFunction, /list_expired_stories_for_cleanup/, 'Expired Story cleanup must query the privileged expiry RPC');
assert.match(storyDeleteFunction, /SUPABASE_SERVICE_ROLE_KEY/, 'Story deletion service key must remain server-side');
assert.doesNotMatch(schema, /insert\s+into\s+storage\.buckets/i, 'Storage buckets must be provisioned through the Storage API');
assert.match(app, /function hasCheeredToday\(id\)/, 'Daily cheer guard is missing');
assert.match(app, /state\.cheerHistory\.some\(function \(item\) \{\s*return item\.toUserId===id && item\.day===today;/, 'Daily Cheer limit must use the dedicated support history');
assert.match(app, /state\.activities\.some\(function \(item\) \{\s*return item\.type==='kudos' && item\.toUserId===id && item\.day===today;/, 'Legacy Cheer activity must also enforce the daily limit');
assert.match(app, /function renderCrewCheers\(\)/, 'Crew Cheers feed renderer is missing');
assert.match(app, /const visibleCrewFriends=crew\.filter\(function \(person\) \{ return person\.id!=='me' && !state\.blockedUsers\.includes\(person\.id\); \}\)/, 'Blocked people must disappear from the home Crew avatars');
assert.match(app, /visibleMemberIds=\(challenge\.memberIds\|\|\[\]\)\.filter\(function \(memberId\) \{ return !state\.blockedUsers\.includes\(memberId\); \}\)/, 'Blocked people must disappear from challenge detail counts and lists');
assert.match(app, /visibleCrewCount=crew\.filter\(function \(person\) \{ return person\.id==='me' \|\| !state\.blockedUsers\.includes\(person\.id\); \}\)\.length/, 'Crew member counts must exclude blocked people');
assert.match(app, /const visibleMemberIds=\(challenge\.memberIds\|\|\[\]\)\.filter\(function \(memberId\) \{ return !state\.blockedUsers\.includes\(memberId\); \}\)/, 'Blocked people must disappear from challenge detail counts and lists');
assert.match(app, /value:crew\.filter\(function \(person\) \{ return person\.id==='me' \|\| !state\.blockedUsers\.includes\(person\.id\); \}\)\.length,label:t\('crewMembers'\)/, 'Profile member totals must exclude blocked people');
assert.match(app, /const cheer=\{id:'cheer-'[\s\S]*?type:'kudos'/, 'A cheer must create a durable support history entry');
assert.match(app, /state\.activities\.unshift\(cheer\)/, 'A cheer must create a local activity event');
assert.match(app, /function showCheckinCelebration\(challenge\)/, 'Check-in celebration is missing');
assert.match(app, /case 'celebrate-crew'/, 'Celebration CTA must navigate to Crew');
assert.match(app, /item\.demo!==true/, 'Sample check-ins must not count as real progress');
assert.match(css, /\.crew-cheers-card/, 'Crew Cheers needs a designed wall');
assert.match(css, /\.checkin-celebration/, 'Check-in celebration needs a designed reward state');
assert.match(html, /<symbol id="i-heart"/, 'Crew Cheers heart icon is missing');

assert.match(css, /\.explore-badge/, 'Explore featured labels need styling');



assert.match(html, /id=["']accountButton["']/, 'Account menu trigger is missing');
assert.match(html, /id=["']authDialog["']/, 'Sign-in dialog is missing');
assert.match(html, /id=["']authForm["']/, 'Sign-in form is missing');
assert.match(html, /id=["']authEmailField["']/, 'Email field must be hideable in password recovery mode');
assert.match(html, /supabase-js@2\.120\.0/, 'Pinned Supabase browser SDK is missing');
assert.match(html, /supabase-config\.js/, 'Browser Supabase config file is not loaded');
assert.match(app, /function initSupabaseAuth\(\)/, 'Supabase Auth client is not initialized');
assert.match(html, /data-action=["']auth-oauth-google["']/, 'Google sign-in button is missing');
assert.match(html, /data-action=["']auth-oauth-facebook["']/, 'Facebook sign-in button is missing');
assert.match(html, /data-action=["']auth-oauth-apple["']/, 'Apple sign-in button is missing');
assert.match(app, /signInWithOAuth\(\{[\s\S]*?provider:provider[\s\S]*?redirectTo:authRedirectUrl\(\)/, 'Social providers must use Supabase OAuth and the app redirect URL');
assert.match(app, /case 'auth-oauth-google':signInWithProvider\('google'\);break;/, 'Google OAuth action is not routed');
assert.match(app, /case 'auth-oauth-facebook':signInWithProvider\('facebook'\);break;/, 'Facebook OAuth action is not routed');
assert.match(app, /case 'auth-oauth-apple':signInWithProvider\('apple'\);break;/, 'Apple OAuth action is not routed');
assert.match(app, /function signInWithProvider\(provider\)/, 'Social OAuth handler is missing');
assert.match(app, /auth\.signInWithPassword|\.signInWithPassword/, 'Email/password sign-in is missing');
assert.match(app, /auth\.signUp|\.signUp\(/, 'Email/password registration is missing');
assert.match(app, /resetPasswordForEmail/, 'Password recovery is missing');
assert.match(app, /auth\.signOut\(\{scope:'local'\}\)/, 'Local sign-out is missing');
assert.match(supabaseConfig, /supabasePublishableKey/, 'Publishable key configuration is missing');
assert.doesNotMatch(supabaseConfig, /service_role|sb_secret/, 'Server-only Supabase secrets must never be in the browser config');
assert.match(css, /\.account-button/, 'Account menu button needs styling');
assert.match(css, /\.auth-tabs/, 'Auth tabs need styling');

assert.match(app, /function renderStoryReactions\(story\)/, 'Story reaction renderer is missing');
assert.match(app, /function seedDemoStorySamples\(\)/, 'Preview should include clearly labelled sample Crew Stories');
assert.match(app, /demo:true/, 'Sample Crew Stories must be identified as preview content');
assert.match(app, /storyDemoBadge.*hidden=Boolean\(story\.remote\)\|\|!story\.demo/, 'Sample Story badge must be visible only on sample Stories');
assert.match(html, /id=["']storyDemoBadge["']/, 'Sample Story preview label is missing');
assert.match(app, /const ownStory=hasStory && isOwnStoryAuthor\(story\.authorId\)/, 'Story authors must see their reaction metrics');
assert.match(app, /button\.disabled=ownStory \|\| !hasStory/, 'Story authors must not react to their own Stories');
assert.match(html, /id=["']storyViewsStats["']/, 'Story owner view statistics are missing');
assert.match(app, /Array\.from\(bar\.querySelectorAll\('\.story-reaction-button'\)\)\.forEach/, 'All Story reaction controls must render independently');
assert.match(app, /function toggleStoryReaction\(reaction\)/, 'Story reaction toggle is missing');
assert.match(app, /async function loadRemoteStories\(silent\)/, 'Authenticated Stories feed loader is missing');
assert.match(app, /remote:true,[\s\S]*?authorId:row\.author_id/, 'Remote Stories must retain the author ID used by the viewer and reaction controls');
assert.match(app, /storiesRail\.addEventListener\('click',[\s\S]*?openStoryForUser\(authorId\)/, 'Story avatars must open directly from the Stories rail on mobile Safari');
assert.match(app, /storage\.from\('crew-stories'\)\.upload/, 'Story photos must upload to the private Supabase bucket');
assert.match(app, /storage\.from\('crew-stories'\)\.download/, 'Story photos must be downloaded through authenticated Storage');
assert.match(app, /from\('story_views'\)\.insert/, 'Story views must persist to Supabase');
assert.match(app, /from\('story_reactions'\)\.upsert/, 'Story reactions must persist to Supabase');
assert.match(app, /postgres_changes/, 'Story feed must subscribe to Supabase Realtime changes');
assert.match(app, /setInterval\(function\(\)\{loadRemoteStories\(true\);\},30000\)/, 'Story feed needs a realtime fallback refresh');
assert.match(app, /functions\.invoke\('delete-story'/, 'Story deletion must call the authenticated Edge Function');
assert.match(app, /storyReactions\.push\(\{storyId:story\.id,userId:'me',reaction:reaction/, 'Story reactions must be persisted per story');
assert.match(app, /case 'story-react':toggleStoryReaction\(button\.dataset\.reaction\);break;/, 'Story reaction action is not routed');
assert.match(app, /case 'share-checkin-story':closeDialog\(\$\('#quickDialog'\)\);openStoryCreator\(id\);break;/, 'Check-in story shortcut is not routed');
assert.match(app, /function openStoryCreator\(challengeId\)/, 'Story composer must support a linked challenge');
assert.match(html, /id=["']storyReactionBar["']/, 'Story reaction controls are missing');
assert.match(html, /data-action=["']story-react["']/, 'Story reaction controls have no action');
assert.match(css, /\.story-reaction-button\.is-selected/, 'Selected Story reaction state is missing');

const shellMatch = sw.match(/const APP_SHELL = \[([\s\S]*?)\];/);
assert.ok(shellMatch, 'Service worker app shell list is missing');
const shellPaths = [...shellMatch[1].matchAll(/['"]([^'"]+)['"]/g)].map((match) => match[1]);
for (const required of ['/','/index.html','/styles.css','/app.js','/supabase-config.js','/manifest.webmanifest','/privacy.html','/terms.html','/logo.png']) {
  assert.ok(shellPaths.includes(required), 'App shell does not cache ' + required);
}
assert.match(sw, /cache\.match\(request, \{\s*ignoreSearch:\s*true\s*\}\)/, 'Versioned assets will miss the offline cache');

assert.ok(manifest.name.includes('CheckInCrew'), 'Manifest app name is incorrect');
assert.equal(manifest.display, 'standalone', 'PWA should use standalone display mode');
assert.ok(manifest.start_url, 'Manifest start_url is missing');
for (const icon of manifest.icons) {
  assert.ok(shellPaths.includes(icon.src), 'Manifest icon is not in the app shell: ' + icon.src);
}

const tables = ['profiles','challenges','challenge_members','checkins','kudos','reports','user_blocks','stories','story_views','story_reactions'];
for (const table of tables) {
  assert.match(schema, new RegExp('alter table public\\.' + table + ' enable row level security;'), 'RLS is not enabled for ' + table);
}
assert.match(schema, /function public\.is_blocked_between\(user_a uuid, user_b uuid\)[\s\S]*?security definer/, 'Symmetric block checks must bypass the block-list RLS safely');
assert.match(schema, /auth\.uid\(\) in \(user_a, user_b\)/, 'Block helper must only inspect pairs involving the current user');
assert.match(schema, /function public\.handle_new_auth_user\(\)[\s\S]*?security definer/, 'New Auth accounts must receive a server-provisioned profile');
assert.match(schema, /raw_user_meta_data ->> 'full_name'[\s\S]*?raw_user_meta_data ->> 'name'/, 'Social provider names should populate new profiles when available');
assert.match(oauthGuide, /https:\/\/qouydegifykotqouszmn\.supabase\.co\/auth\/v1\/callback/, 'Social provider callback URL must match the Supabase project');
assert.match(oauthProfileMigration, /raw_user_meta_data ->> 'full_name'[\s\S]*?raw_user_meta_data ->> 'name'/, 'OAuth profile migration must recognize social provider name metadata');
assert.match(storyCommunityMigration, /add column if not exists is_community boolean/, 'Stories community needs a server-side membership marker');
assert.match(storyCommunityMigration, /after insert on public\.profiles/, 'New profiles must automatically join the Stories community');
assert.match(storyCommunityMigration, /alter publication supabase_realtime add table public\.stories/, 'Stories must be added to the Realtime publication');
assert.match(storyCommunityMigration, /alter publication supabase_realtime add table public\.story_views/, 'Story views must be added to the Realtime publication');
assert.match(storyCommunityMigration, /alter publication supabase_realtime add table public\.story_reactions/, 'Story reactions must be added to the Realtime publication');
assert.match(schema, /if not exists \([\s\S]*?pg_catalog\.pg_timezone_names[\s\S]*?profile_timezone := 'UTC'/, 'Invalid sign-up time zones must safely fall back to UTC');
assert.match(schema, /grant select, insert, update on public\.profiles to authenticated/, 'Authenticated clients need explicit profile read/insert/update grants');
assert.match(schema, /as \$profile\$[\s\S]*?\$profile\$;/, 'Auth profile trigger must have a valid PostgreSQL function delimiter');
assert.match(schema, /create trigger on_auth_user_created[\s\S]*?after insert on auth\.users/, 'Auth profile provisioning trigger is missing');
assert.match(schema, /'member_' \|\| right\(replace\(new\.id::text,'-',''\),16\)/, 'Profile usernames must be collision-resistant by default');
assert.match(schema, /function public\.is_active_member\(challenge_id_input uuid\)/, 'Membership helper must only accept a challenge ID');
assert.doesNotMatch(schema, /function public\.is_active_member\([^)]*,/, 'Membership helper must not accept an arbitrary user ID');
assert.match(schema, /cm\.user_id = auth\.uid\(\)/, 'Membership helper must bind access to auth.uid()');
assert.match(schema, /checkins\.timezone = p\.timezone/, 'Check-ins must use the trusted profile time zone');
assert.match(schema, /checkins\.local_date = \(now\(\) at time zone p\.timezone\)::date/, 'Check-in local date must be server-derived from the profile time zone');
assert.match(schema, /pg_catalog\.pg_timezone_names/, 'Profile time zones must be validated');
assert.match(schema, /function public\.validate_kudos_membership\(\)/, 'Kudos recipient validation trigger is missing');
assert.match(schema, /function public\.list_expired_stories_for_cleanup\(\)/, 'Expired story listing function is missing');
assert.match(schema, /function public\.finalize_expired_story_cleanup\(p_story_ids uuid\[\]\)/, 'Expired Story finalization function is missing');
assert.match(schema, /pg_advisory_xact_lock\(hashtextextended\(auth\.uid\(\)::text, 0\)\)/, 'Story publishing limit must be concurrency-safe');
assert.match(schema, /recent_story_count >= 10/, 'Server-side Story quota is missing');
assert.match(schema, /not exists \(\s*select 1 from public\.user_blocks b[\s\S]*?s\.author_id/, 'Story visibility must respect blocks in both directions');
assert.match(schema, /create unique index if not exists kudos_one_per_recipient_per_day\s+on public\.kudos\(from_user_id,to_user_id,local_date\)/, 'One daily Cheer per recipient must be enforced across challenges');
assert.match(schema, /create policy "challenge members can read unblocked checkins"/, 'Blocked users must not see the other member check-ins');
assert.match(schema, /create policy "members can read unblocked members in their challenges"/, 'Blocked users must disappear from shared member lists');
assert.match(schema, /create policy "viewers and authors can read unblocked story views"/, 'Blocked Story viewers must be hidden');
assert.match(schema, /create policy "crew can read unblocked story reactions"/, 'Blocked Story reactions must be hidden');
assert.match(supabaseGuide, /private/i, 'Supabase setup must specify private Story storage');
assert.match(supabaseGuide, /cron\.schedule/, 'Supabase setup must include scheduled expiry cleanup');
assert.match(supabaseGuide, /delete-story/, 'Supabase setup must document the authenticated delete function');
assert.match(schema, /new\.to_user_id/, 'Kudos trigger must validate the recipient');
assert.match(schema, /b\.blocker_id = new\.from_user_id/, 'Kudos must respect user blocks');
assert.doesNotMatch(schema, /now\(\) at time zone timezone/, 'Check-in policy must not trust a client-supplied timezone');

assert.match(privacy, /Browser preview/, 'Privacy notice must describe the current preview accurately');
assert.match(terms, /Browser preview|interactive demonstration/, 'Terms must describe the current preview accurately');
assert.match(supabaseGuide, /Storage API/i, 'Supabase guide must require Storage API for file operations');
assert.match(supabaseGuide, /cron\.schedule/, 'Supabase guide must include scheduled story expiry cleanup');
assert.match(supabaseGuide, /SUPABASE_SERVICE_ROLE_KEY/, 'Supabase guide must keep service-role credentials server-side');

console.log('CheckInCrew QA smoke checks passed.');
console.log('HTML IDs:', ids.length, '| bound static IDs:', new Set(boundIds).size, '| navigation destinations:', new Set(pages).size, '| static actions:', new Set(staticActions).size, '| RLS tables:', tables.length, '| Story media:', 'Supabase Storage + IndexedDB preview');
