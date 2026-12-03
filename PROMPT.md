# Boot2Root — Complete Website Development Specification

## 1. Project overview

Build a complete, production-ready event management and learning platform for **Boot2Root**, a four-week hands-on cybersecurity programme organised by **Google Developer Groups on Campus (GDGoC), Netaji Subhash Engineering College (NSEC)**.

Boot2Root is a beginner-friendly cybersecurity education programme open to undergraduate students from all colleges and academic disciplines.

The platform must serve as the central destination for the entire event lifecycle, including:

- Participant registration and authentication.
- Participant profiles and dashboards.
- Four-week learning programme.
- Webinar schedules and session access links.
- Learning resources and announcements.
- Weekly practical challenges.
- Challenge submissions and scoring.
- Final individual Mini CTF.
- Live leaderboard and participant rankings.
- Organizer administration and event management.

This is not simply an event landing page. It is a complete event management and learning experience.

**Primary objective:** Deliver an exceptionally smooth, accessible, beginner-friendly experience while maintaining Google's design philosophy, visual language, and interface consistency.

Prioritise user experience over unnecessary visual complexity.

---

# 2. Non-negotiable design principles

These rules apply throughout the entire application.

### Google design philosophy

Use Google's design philosophy as the foundation for the complete interface.

Design references:

- Google I/O.
- Google Skills.
- Google for Developers.
- Material Design 3.
- Google Workspace.

The final interface should feel like an official Google Developer ecosystem product.

It must be modern, minimal, polished, spacious, welcoming, and intuitive.

### Typography

Use Google Sans and other classic sans-serif fonts exclusively.

Preferred font hierarchy:

- Google Sans: Headings, titles and prominent interface elements.
- Google Sans Text: Body content, where available.
- Roboto: Secondary interface typography and fallback.
- Arial / sans-serif: Final fallback.

Typography requirements:

- Consistent typographic hierarchy.
- Comfortable reading sizes.
- Appropriate line heights.
- Clear distinction between headings, descriptions and metadata.
- No unnecessary bold typography.
- No excessively large display text.
- No condensed or futuristic fonts.

**Strictly prohibited:**

- Monospace fonts anywhere in the interface.
- Inter, Poppins, Montserrat or decorative display fonts.
- Terminal-style typography.
- Hacker-themed typography.

Even challenge codes, flags, technical instructions and terminal-like content should use the approved sans-serif typography.

Use legally available Google Sans font assets. Do not assume that a font can be loaded from Google Fonts if it is not publicly distributed there.

### Color system

Use Google's classic four-color identity:

| Color | Hex | Usage |
|---|---|---|
| Google Blue | #4285F4 | Primary actions, links, selected states |
| Google Red | #EA4335 | Errors, destructive actions |
| Google Yellow | #FBBC05 | Warnings and attention indicators |
| Google Green | #34A853 | Success, completion and positive feedback |
| Google Dark | #202124 | Primary text |
| Google Grey | #5F6368 | Secondary text |
| Light Grey | #F8F9FA | Page backgrounds |
| White | #FFFFFF | Cards and surfaces |

Color usage must remain restrained.

Blue should be the primary interface color. Red, yellow and green should communicate meaningful states, not decorate every component.

Do not force all four Google colors into every screen.

### Themes

Implement a complete light and dark theme.

Light theme:
- White surfaces.
- Very light grey backgrounds.
- Dark primary text.
- Google Blue interaction states.
- Subtle, neutral borders.

Dark theme:
- Deep neutral backgrounds.
- Slightly elevated dark surfaces.
- Comfortable text contrast.
- Restrained Google color accents.
- Avoid pure black backgrounds as the default.

Themes must be consistent across every route and component.

### Shapes and surfaces

- Rounded cards and containers.
- Consistent corner-radius system.
- Subtle borders.
- Very light shadows where necessary.
- Comfortable padding and spacing.
- Clean separators.
- Minimal visual noise.

Use whitespace to establish hierarchy.

### Absolute design restrictions

- No gradients, including text, buttons, backgrounds and cards.
- No screaming capital letters.
- Never use all-uppercase section headings, buttons or navigation labels.
- Use natural sentence case.
- No pulse animations.
- No flashing elements.
- No aggressive animations.
- No unnecessary parallax.
- No neon effects.
- No glowing buttons.
- No hacker-themed green-on-black interfaces.
- No excessive glassmorphism.
- No floating decorative elements.
- No unnecessary 3D illustrations.

Animations must be subtle, short and purposeful. Prefer simple transitions, hover feedback and natural page transitions. Respect reduced-motion preferences.

---

# 3. Component and frontend restrictions

Use:

- shadcn/ui.
- React Bits (ReactBits).

Only use components from these libraries for interface components.

Prefer shadcn/ui for:
- Buttons.
- Cards.
- Dialogs.
- Dropdown menus.
- Forms.
- Inputs.
- Tabs.
- Tables.
- Tooltips.
- Navigation.
- Select menus.
- Alerts.
- Toasts.
- Progress indicators.
- Command interfaces.

Use ReactBits selectively when a specific component genuinely improves the experience.

Do not introduce another component library.

Do not install a collection of UI libraries simply to obtain individual components.

The design should remain consistent rather than looking like a collection of unrelated component demos.

Additional requirements:

- Use Lucide icons consistently.
- Avoid emoji as interface icons.
- Use accessible semantic HTML.
- Implement responsive layouts.
- Support mobile, tablet and desktop.
- Ensure keyboard accessibility.
- Provide visible focus states.
- Use loading skeletons for asynchronous content.
- Implement useful empty states.
- Implement clear error states.
- Provide confirmation before destructive operations.

Avoid excessive component abstraction. Create reusable components when they improve consistency and maintainability.

---

# 4. Technology stack

Use the following architecture.

### Frontend

- Next.js with App Router.
- React.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.
- React Bits.
- Lucide icons.

Use server components by default and client components only when interaction or client-side functionality requires them.

### Authentication

Use Firebase Authentication with Google Sign-In.

Requirements:

1. Users authenticate using their Google accounts.
2. Firebase handles Google OAuth authentication.
3. The frontend receives the Firebase authentication identity.
4. The backend verifies Firebase ID tokens using Firebase Admin SDK.
5. Create secure server-side session cookies after successful verification.
6. Maintain a database mapping between Firebase UID and the participant profile.
7. Never trust a UID, role or email address supplied directly by the client.
8. Validate authentication on protected server routes and actions.
9. Implement secure logout and session revocation.
10. Handle expired and invalid sessions gracefully.

Do not implement a separate password-based authentication system.

### Backend

Use Next.js server-side functionality and Node.js runtime for backend operations.

Use:

- Firebase Admin SDK for authentication verification.
- PostgreSQL for persistent data.
- node-postgres (`pg`) for database connectivity.
- Raw SQL queries only.

**Strict database restriction: No ORM.**

Do not use:
- Prisma.
- Drizzle ORM.
- Sequelize.
- TypeORM.
- Any other ORM.

All database interactions must use explicit SQL statements.

Create a dedicated database access layer with reusable query functions and connection pooling.

Use PostgreSQL transactions wherever multiple related database operations must succeed or fail together.

### Database

Use PostgreSQL as the single source of truth for:

- Participants.
- Event registrations.
- Roles and permissions.
- Weekly modules.
- Session schedules.
- Webinar links.
- Announcements.
- Learning resources.
- Challenges.
- Challenge submissions.
- Scores.
- Leaderboard data.
- Audit logs.
- Event configuration.

Firebase should handle authentication, not replace PostgreSQL as the application's data store.

---

# 5. Event structure and content

Use the official Boot2Root programme brochure as the source of truth for event content.

Do not invent speaker names, dates, session links, schedules or event statistics.

All operational information should be configurable through the admin panel.

## Programme overview

Event title: Boot2Root: Four-Week Hands-On Cybersecurity Programme.

Organiser: Google Developer Groups on Campus (GDGoC), NSEC.

Eligibility: Undergraduate students from all colleges and disciplines.

Format: Online interactive sessions with guided hands-on sandbox labs.

Duration: Four weeks, one session each week.

Regular session duration: Approximately 2 hours.

Final week session: Approximately 2.5 hours.

Registration fee: Free.

Prerequisite: Basic computer literacy. No previous cybersecurity experience required.

## Week 1: Understand

**Introduction to Cybersecurity**

Topics:
- Cybersecurity fundamentals.
- CIA triad.
- Security domains.
- Threat landscapes.
- Red Team, Blue Team and Purple Team.
- Common threat vectors.
- Linux command-line introduction.
- Ethics and responsible security research.

Practical activity:
- Scoped target reconnaissance against a pre-staged sandbox.
- Baseline system exposure identification.
- Knowledge-check quiz.
- Sample artifact analysis.

## Week 2: Investigate

**Information Gathering and OSINT**

Topics:
- Passive reconnaissance.
- OSINT methodologies.
- Search operators and Google Dorking.
- Public code investigation.
- Digital footprints.
- WHOIS and DNS analysis.
- Certificate Transparency.
- Document metadata.
- Active reconnaissance.
- Nmap and service enumeration.
- Operational security.

Practical activity:
A fictional organization called Nexus Global Tech is used for the guided investigation.

Participants:
- Locate flags in DNS TXT records.
- Analyse document metadata.
- Perform scoped sandbox reconnaissance.
- Submit a one-page intelligence summary.

## Week 3: Test

**Web Hacking and Application Security**

Topics:
- HTTP request-response architecture.
- HTTP methods, headers, cookies and sessions.
- OWASP Top 10.
- SQL Injection.
- Cross-Site Scripting.
- Broken access control.
- IDOR.
- Burp Suite.

Practical activity:
- Guided walkthrough of a containerized vulnerable application.
- Inspect and intercept HTTP requests.
- Identify validation flaws.
- Complete three targeted challenge tasks.

## Week 4: Compete

**Bug Bounty Fundamentals and Mini CTF**

Topics:
- Bug bounty ecosystems.
- Researcher workflows.
- Scope and program policies.
- Responsible disclosure.
- Vulnerability reporting.
- Jeopardy-style CTF.
- Continued learning resources.

Final competition:
- Individual Mini CTF.
- Approximately 50 minutes of competition time.
- Dedicated CTFd platform.
- Reconnaissance, web security and digital forensics categories.
- Live scoreboard.
- Winner recognition.

The Boot2Root website should provide a unified experience around this programme.

---

# 6. Website architecture and navigation

Build three distinct experiences:

1. Public website.
2. Authenticated participant portal.
3. Protected organizer dashboard.

## Public website

Suggested navigation:

- Home.
- Programme.
- Schedule.
- About.
- FAQ.
- Register / Sign in.

The navigation should remain minimal and responsive.

### Home page

Create a polished event landing page.

Hero section:
- Boot2Root branding.
- Short event description.
- Four-week programme indicator.
- Clear registration CTA.
- Secondary CTA to explore the curriculum.

Suggested headline:

"Your first step into cybersecurity."

Suggested supporting text:

"Learn the fundamentals, investigate digital footprints, explore web security, and put your skills to the test through a four-week hands-on programme."

Do not make the landing page look like a conventional CTF competition homepage.

Include:

1. Hero section.
2. Programme overview.
3. Four-week curriculum cards.
4. What participants will learn.
5. Session and webinar information.
6. Speaker section.
7. Final Mini CTF introduction.
8. FAQ.
9. Organizer information.
10. Footer.

All content must be responsive.

### Programme page

Display all four weeks in a well-structured learning roadmap.

Each week should have:
- Week number.
- Theme.
- Brief description.
- Learning objectives.
- Core topics.
- Practical activity.
- Current availability/status.

Use consistent card layouts and clear visual grouping.

Do not overload the page with paragraphs. Make the curriculum easy to scan.

### Schedule page

Display:
- Upcoming sessions.
- Date and time.
- Topic.
- Speaker.
- Duration.
- Session status.
- Webinar access information.

Use appropriate timezone handling, defaulting to Asia/Kolkata.

Session dates and links must be editable through the admin dashboard.

Do not display fake dates or placeholder webinar URLs as real event information.

---

# 7. Participant registration and onboarding

Registration must be simple, quick and beginner-friendly.

### Authentication flow

1. User clicks Register.
2. User signs in through Google.
3. Firebase authenticates the user.
4. Backend verifies the Firebase identity.
5. Check whether the account already exists.
6. If new, create a participant onboarding record.
7. Collect the required participant information.
8. Validate the information server-side.
9. Complete registration.
10. Redirect to the participant dashboard.

### Registration fields

Collect:

- Full name.
- College / University.
- Academic department or discipline.
- Current academic year.
- Optional contact email if different from the authenticated Google account, subject to a clear verification policy.

Automatically derive authenticated email and Firebase UID from the verified session.

Do not collect unnecessary personal information.

Registration should be free.

### Beginner-friendly onboarding

After registration, show a clear welcome experience.

Explain:
- What Boot2Root is.
- How the four weeks work.
- Where sessions will be available.
- How to access learning materials.
- How weekly challenges work.
- How points and leaderboards work.
- Where to ask for assistance.

Do not overwhelm first-time users with too many instructions.

Provide a progress-oriented onboarding checklist.

Include an option to revisit onboarding information later.

---

# 8. Participant dashboard

This is one of the most important parts of the application.

Create an intuitive, clean dashboard.

Suggested sidebar/navigation:

- Overview.
- Learning programme.
- Sessions.
- Challenges.
- Leaderboard.
- Announcements.
- My profile.

### Dashboard overview

Display:

**Welcome section**
- Participant name.
- Current programme status.
- Helpful introductory message.

**Progress section**
- Weeks completed.
- Current week.
- Overall learning progress.
- Challenges completed.

**Upcoming session**
- Topic.
- Date.
- Time.
- Speaker.
- Access button when the session is available.

**Current challenges**
- Active challenge count.
- Completed challenge count.
- Pending submissions.

**Leaderboard summary**
- Current rank.
- Current score.
- Top participant preview.

**Announcements**
- Latest event updates.
- Important notices.

Use visual hierarchy rather than displaying every metric as a separate large card.

Do not overwhelm the dashboard with statistics.

### Dashboard states

Support:
- Newly registered participant.
- Programme not yet started.
- Active programme.
- Completed programme.
- Competition day.
- Programme concluded.

Every state should explain the next useful action.

Never show a blank dashboard.

---

# 9. Learning programme and webinar management

The learning area should make the four-week curriculum feel like a guided journey.

### Learning overview

Display all four weeks and their completion statuses.

Suggested states:
- Upcoming.
- Available.
- In progress.
- Completed.
- Locked.

Do not lock educational material unnecessarily.

### Individual week page

Each week should provide:

1. Introduction.
2. Learning objectives.
3. Topics.
4. Session information.
5. Speaker details.
6. Webinar access link.
7. Learning resources.
8. Practical activity.
9. Weekly challenges.
10. Completion status.

### Webinar links

Webinar links must never be hardcoded.

Organizers should be able to configure:
- Platform.
- Meeting URL.
- Start time.
- End time.
- Access availability.
- Session instructions.

Only authenticated registered participants should be allowed to access restricted webinar URLs.

Display a clear session status:
- Upcoming.
- Available.
- Ended.
- Postponed.

The Join Session button should only become available according to the configured access policy.

Never expose private webinar URLs through public API responses or page source before access is authorized.

### Learning resources

Support:
- PDF documents.
- External learning links.
- Videos.
- Text-based instructions.
- Downloadable materials.

Every resource should have:
- Title.
- Description.
- Relevant week.
- Resource type.
- Access policy.

Use a simple, readable layout.

---

# 10. Weekly challenge system

Build an internal challenge management system for weekly practical activities.

The challenge experience should be approachable for beginners while remaining technically functional.

### Challenge categories

Support categories such as:
- General Security.
- Reconnaissance.
- OSINT.
- Web Security.
- Cryptography.
- Digital Forensics.
- Linux.

Categories should be configurable by administrators.

### Challenge listing

Each challenge card should show:
- Title.
- Short description.
- Week.
- Category.
- Difficulty.
- Points.
- Status.
- Completion indicator.

Difficulty indicators:
- Beginner.
- Intermediate.
- Advanced.

Do not rely solely on colors to communicate difficulty.

### Challenge detail page

Display:
- Challenge title.
- Description.
- Instructions.
- Learning objectives.
- Required materials.
- Attachments or resource links.
- Hints, when available.
- Point value.
- Submission area.

### Flag submission

Support flag-based challenge submissions.

Requirements:
- Submit flags through authenticated server endpoints.
- Validate every submission on the server.
- Never expose correct flags to the frontend.
- Never send secret challenge configuration to the client.
- Provide clear success and failure feedback.
- Prevent duplicate scoring.
- Record submission timestamps.
- Record incorrect attempts where appropriate.
- Apply rate limits.
- Support challenge deadlines.
- Allow administrators to disable challenges.

Store flag verification secrets using keyed cryptographic hashes, with the secret key kept outside the database. Use constant-time comparison when validating candidate digests.

Avoid revealing whether an incorrect flag is close to the correct answer.

### Beginner-friendly behaviour

Do not punish participants excessively for incorrect submissions.

Provide helpful messages:
- Correct flag.
- Incorrect flag.
- Challenge not yet available.
- Challenge already completed.
- Submission limit reached.
- Challenge expired.

Hints should help participants learn instead of simply revealing answers.

---

# 11. Final Mini CTF integration

The brochure specifies CTFd as the platform for the final individual Jeopardy-style Mini CTF.

Use CTFd for the final competition rather than creating an entirely separate CTF engine.

The Boot2Root website remains the central participant portal.

Integrate:
- Competition information.
- Start and end time.
- Competition instructions.
- CTFd access.
- Participant eligibility.
- Live scoreboard or synchronized rankings.
- Winner recognition.

Where supported, retrieve CTFd data through a server-side integration.

Never expose CTFd API tokens in frontend code.

Use a server-side adapter so the implementation is not tightly coupled to one external CTF provider.

If real-time scoreboard integration is unavailable, provide a clearly labelled link to the official CTFd scoreboard instead of displaying fabricated rankings.

Clearly distinguish weekly programme challenges from final competition challenges.

---

# 12. Leaderboard

Create an attractive and readable participant leaderboard.

Display:
- Rank.
- Participant name.
- College.
- Total score.
- Challenges completed.

Provide:
- Overall leaderboard.
- Weekly leaderboard.
- Final CTF leaderboard.
- Participant's own rank.

Use a restrained podium design for the top three participants.

Do not exaggerate the podium with animations or decorative effects.

### Scoring requirements

- Scores must be calculated server-side.
- Never accept client-supplied scores.
- A successful challenge must award points only once.
- Prevent duplicate submissions from creating duplicate points.
- Maintain transactional consistency.
- Support challenge point adjustments by administrators.
- Preserve historical submission and score records.
- Handle ranking ties deterministically.

Document the tie-breaking policy and make it configurable where appropriate.

### Performance

Avoid recalculating the entire leaderboard for every page request.

Use indexed queries and an appropriate caching strategy.

Ensure that the leaderboard remains consistent with PostgreSQL's authoritative scoring records.

---

# 13. Announcements and notifications

Create an announcement centre.

Organizers should be able to publish:
- General event announcements.
- Session reminders.
- Schedule changes.
- Challenge releases.
- Competition instructions.
- Important notices.

Support announcement categories:
- General.
- Important.
- Schedule.
- Learning.
- Competition.

Participants should be able to view announcements chronologically.

Important notices should be visually distinguishable without aggressive colors or animations.

Add unread/read states if appropriate.

---

# 14. Organizer administration dashboard

Build a separate protected organizer interface.

Only authorized users with appropriate roles may access it.

Do not use a publicly accessible admin registration system.

### Admin overview

Display:
- Total registered participants.
- Registration activity.
- Current programme week.
- Active challenges.
- Pending submissions.
- Upcoming sessions.
- Recent announcements.
- Competition status.

### Participant management

Organizers should be able to:
- Search participants.
- Filter by college.
- Filter by academic year.
- View participant profiles.
- View individual progress.
- View submissions.
- View scores.
- Disable or suspend an account when justified.
- Export permitted participant information.

### Session management

Create, update and delete sessions.

Manage:
- Topic.
- Week.
- Speaker.
- Description.
- Date.
- Start/end time.
- Webinar platform.
- Private meeting URL.
- Access status.

### Challenge management

Administrators should be able to:
- Create challenges.
- Edit challenge descriptions.
- Set categories.
- Set difficulty.
- Set points.
- Upload attachments.
- Configure challenge availability.
- Configure deadlines.
- Create and manage hints.
- Configure flag verification secrets.
- Enable or disable challenges.
- Review submissions.

Never display plaintext challenge verification secrets to ordinary administrators after creation.

### Announcement management

Create, edit, publish and archive announcements.

### Leaderboard management

Provide controlled administrative actions for score corrections.

Every score modification must:
- Require appropriate permission.
- Record the administrator.
- Record the reason.
- Record the previous and new values.
- Be written to an immutable audit history.

### Role management

Support:
- Participant.
- Organizer.
- Administrator.

Use role-based access control.

An administrator must not be able to grant themselves additional privileges through a manipulated request.

---

# 15. Database design

Use PostgreSQL with raw SQL exclusively.

Create versioned SQL migrations.

Suggested entities:

- users
- participants
- roles
- user_roles
- event_settings
- programme_weeks
- sessions
- learning_resources
- announcements
- challenges
- challenge_hints
- challenge_submissions
- score_ledger
- audit_logs
- external_integrations

Design relationships with proper primary keys, foreign keys, unique constraints and indexes.

Important requirements:

1. Firebase UID must have a unique mapping to a local user.
2. Participant registration must not create duplicate accounts.
3. A participant must not be able to register multiple times using the same Firebase identity.
4. Challenge submissions must reference both participant and challenge.
5. Successful scoring must be protected against duplicate awards.
6. All timestamps should use PostgreSQL `TIMESTAMPTZ`.
7. Maintain a consistent UTC database time policy.
8. Convert to Asia/Kolkata for presentation.
9. Store scores as numeric integers where possible.
10. Preserve audit and historical records.

Use transactions for:
- Participant registration.
- Challenge completion and score allocation.
- Score corrections.
- Role changes.
- Related administrative changes.

Use appropriate indexes for:
- Firebase UID.
- Participant email.
- Challenge ID.
- Submission timestamps.
- Participant scores.
- Session dates.
- Announcement publication dates.

Use connection pooling with safe pool limits.

Do not expose database credentials or connect directly to PostgreSQL from the browser.

---

# 16. Security requirements

Security is a core architectural requirement, not a final optimization.

Use secure defaults throughout the application.

### Authentication and authorization

- Verify Firebase ID tokens on the server.
- Use Firebase Admin SDK.
- Use secure, HttpOnly and SameSite session cookies.
- Use appropriate Secure cookie settings in production.
- Implement CSRF protection for cookie-authenticated state-changing operations.
- Validate authorization on every protected server operation.
- Enforce role-based permissions server-side.
- Never trust frontend route protection alone.
- Support session expiration and revocation.

### Database security

- Use parameterized SQL queries everywhere.
- Never concatenate untrusted input into SQL statements.
- Prevent SQL injection.
- Use a least-privilege database account.
- Keep database credentials in environment variables or a secret manager.
- Never expose database connections to the client.
- Use TLS for production database connections where supported.
- Validate input before database operations.

### Application security

- Implement server-side input validation.
- Sanitize and safely render user-controlled content.
- Prevent XSS.
- Apply strict Content Security Policy where feasible.
- Configure appropriate security headers.
- Restrict CORS to required origins.
- Protect against CSRF.
- Add rate limiting to authentication-related actions, submissions and sensitive endpoints.
- Prevent user enumeration where practical.
- Prevent insecure direct object references.
- Avoid leaking stack traces or internal implementation details.
- Keep dependencies updated.
- Protect file uploads through size, type and content validation.
- Do not execute uploaded files.
- Use safe file storage and access controls.

### Challenge security

- Keep correct flags server-side.
- Never send answer keys in API responses.
- Do not trust client-side scoring.
- Rate-limit flag submissions.
- Prevent replay-based duplicate scoring.
- Record relevant security events.
- Keep sandbox environments isolated from application infrastructure.

### Privacy

Collect only information necessary to operate the event.

Do not expose:
- Participant email addresses publicly.
- Firebase UIDs.
- Private session URLs.
- Internal administrative data.
- Hidden challenge flags.
- Authentication tokens.
- Secret integration credentials.

The public leaderboard should display only approved participant information.

### Auditing

Log sensitive administrative activities:
- Authentication-related security events.
- Role changes.
- Challenge changes.
- Score adjustments.
- Participant suspension.
- Session and link modifications.

Never log passwords, authentication tokens, private challenge flags or unnecessary personal data.

---

# 17. User experience requirements

The target audience includes students with absolutely no previous cybersecurity experience.

The interface must not assume that a participant knows:
- What CTF means.
- What OSINT means.
- What a flag is.
- How challenges work.
- How scoring works.
- How to access technical labs.

Explain unfamiliar terms through contextual descriptions and helpful tooltips.

Use plain English.

### Important UX principles

- Keep registration simple.
- Make the next action obvious.
- Provide contextual help.
- Use understandable labels.
- Avoid excessive navigation depth.
- Keep important information easy to discover.
- Display meaningful progress.
- Provide clear feedback after every action.
- Prevent accidental destructive actions.
- Make forms forgiving and accessible.
- Preserve user input when validation fails.
- Display useful loading and error messages.
- Make mobile navigation comfortable.
- Keep the interface consistent across all pages.

Avoid displaying technical implementation details to ordinary participants.

A participant should never feel lost inside the website.

---

# 18. Accessibility and responsiveness

Follow WCAG 2.2 AA principles where applicable.

Requirements:
- Semantic HTML.
- Keyboard navigation.
- Visible focus indicators.
- Sufficient color contrast.
- Accessible labels.
- Correct heading hierarchy.
- Screen-reader-friendly feedback.
- Accessible dialogs.
- Reduced-motion support.
- Responsive tables.
- Responsive navigation.
- Touch-friendly interactive targets.

Mobile experience must be designed intentionally rather than simply shrinking the desktop interface.

Test at common mobile, tablet and desktop breakpoints.

---

# 19. Performance and reliability

Build with performance and maintainability in mind.

Requirements:
- Server-side rendering where appropriate.
- Efficient database queries.
- Pagination for large tables.
- Avoid unnecessary client-side JavaScript.
- Optimize images and assets.
- Lazy-load noncritical content.
- Use appropriate caching.
- Handle database connection failures gracefully.
- Use loading skeletons for slow operations.
- Avoid unnecessary polling.
- Use appropriate refresh or synchronization intervals for leaderboard updates.
- Provide meaningful fallback states when external services are unavailable.

Do not sacrifice correctness or security for perceived performance.

---

# 20. Application routes

Implement a clear route structure.

Suggested public routes:

- `/`
- `/programme`
- `/schedule`
- `/about`
- `/faq`
- `/register`
- `/login`

Participant routes:

- `/dashboard`
- `/dashboard/learning`
- `/dashboard/learning/[week]`
- `/dashboard/sessions`
- `/dashboard/challenges`
- `/dashboard/challenges/[id]`
- `/dashboard/leaderboard`
- `/dashboard/announcements`
- `/dashboard/profile`

Organizer routes:

- `/admin`
- `/admin/participants`
- `/admin/sessions`
- `/admin/challenges`
- `/admin/submissions`
- `/admin/leaderboard`
- `/admin/announcements`
- `/admin/settings`
- `/admin/audit-logs`

All protected routes must enforce server-side authorization.

---

# 21. Development and code quality requirements

Maintain a clean and understandable codebase.

Requirements:

- TypeScript throughout.
- Strict TypeScript configuration.
- Reusable components.
- Clear separation of frontend, business logic and database access.
- Centralized authentication and authorization utilities.
- Centralized error handling.
- Strong server-side validation.
- Raw SQL query modules.
- Versioned database migrations.
- Consistent naming conventions.
- No duplicated business logic.
- No unnecessary dependencies.
- No insecure shortcuts.

Do not use mock data to simulate completed backend functionality.

Temporary development fixtures are acceptable only when clearly isolated from production data.

Never claim a feature is implemented when it is only a static visual demonstration.

---

# 22. Environment configuration and deployment

Create a documented `.env.example`.

Expected configuration includes:

- Firebase project configuration.
- Firebase Admin SDK credentials or supported service-account configuration.
- PostgreSQL connection configuration.
- Session cookie configuration.
- Application URL.
- CTFd integration configuration.
- Rate-limit configuration.
- File storage configuration if external storage is used.

Never commit actual secrets.

Never expose server-side Firebase credentials or PostgreSQL credentials through `NEXT_PUBLIC_*` environment variables.

Provide:
- SQL migrations.
- Development setup instructions.
- Firebase authentication setup.
- PostgreSQL setup.
- Production deployment instructions.
- Security configuration checklist.
- Admin bootstrap procedure.

Do not create a public endpoint that allows anyone to become an administrator.

---

# 23. Implementation priorities

Develop the application in the following order.

### Phase 1: Foundation

- Establish the Next.js architecture.
- Configure TypeScript and Tailwind.
- Implement the Google-inspired design system.
- Configure shadcn/ui.
- Establish typography and themes.
- Build the public landing page and navigation.
- Establish the PostgreSQL connection layer.
- Create SQL migrations.

### Phase 2: Authentication and registration

- Configure Firebase Google authentication.
- Implement secure server-side verification.
- Implement session management.
- Implement participant registration.
- Implement onboarding.
- Establish role-based authorization.

### Phase 3: Participant experience

- Build the participant dashboard.
- Build the curriculum interface.
- Build session pages.
- Implement protected webinar links.
- Build learning resource access.
- Build announcements.

### Phase 4: Challenges and scoring

- Implement challenge management.
- Implement flag verification.
- Implement submissions.
- Implement score allocation.
- Implement the leaderboard.
- Add submission history and participant progress.

### Phase 5: Organizer dashboard

- Participant management.
- Session management.
- Challenge management.
- Submission management.
- Announcement management.
- Leaderboard management.
- Audit logs.
- Application settings.

### Phase 6: CTFd integration

- Configure external CTF integration.
- Build final competition information pages.
- Implement secure server-side integration where supported.
- Display synchronized competition results or link to the official CTFd scoreboard.

### Phase 7: Quality and security

- Test authentication and session handling.
- Test role-based permissions.
- Test SQL injection resistance.
- Test XSS and CSRF protections.
- Test challenge submission logic.
- Test duplicate scoring protection.
- Test participant isolation.
- Test admin authorization.
- Test responsive layouts.
- Test accessibility.
- Test database failure handling.
- Perform production build validation.

---

# 24. Acceptance criteria

The project is considered complete only when:

1. Participants can register using Google Sign-In.
2. Firebase authentication is verified server-side.
3. Participant information is stored in PostgreSQL.
4. Participants can access their dashboards.
5. The four-week curriculum is navigable.
6. Session schedules and webinar links work.
7. Protected webinar links are not publicly exposed.
8. Weekly challenges can be created and managed.
9. Participants can submit flags securely.
10. Correct submissions award points exactly once.
11. Incorrect submissions do not alter scores.
12. Leaderboards display accurate rankings.
13. Final Mini CTF information and CTFd integration work.
14. Organizers can manage the complete event.
15. Role-based permissions are enforced server-side.
16. Sensitive actions are recorded in audit logs.
17. The application works on desktop and mobile.
18. Light and dark themes work consistently.
19. The application follows the specified Google-inspired design language.
20. No prohibited design elements or typography are present.
21. PostgreSQL is accessed exclusively through raw parameterized SQL.
22. No critical authentication, authorization or data exposure vulnerabilities remain.

---

# 25. Final design and development instruction

Think of this platform as a combination of Google I/O, Google Skills and a beginner-friendly cybersecurity learning portal.

The public website should communicate the event beautifully.

The participant portal should make learning and participation effortless.

The challenge interface should make technical activities understandable.

The leaderboard should motivate healthy competition.

The organizer dashboard should make the entire event manageable without requiring direct database operations.

Above everything else, maintain the following hierarchy:

1. User experience.
2. Beginner accessibility.
3. Security and privacy.
4. Visual consistency.
5. Performance.
6. Maintainability.

Do not compromise the Google-focused design language to make the platform look more like a traditional hacking website.

Do not introduce unnecessary features outside the programme scope.

Do not substitute static mockups for working functionality.

Build the complete application with a cohesive design system, reliable backend functionality, secure architecture and production-quality implementation.

**The final result should feel like a Google-designed educational product built specifically for Boot2Root by GDGoC NSEC.**