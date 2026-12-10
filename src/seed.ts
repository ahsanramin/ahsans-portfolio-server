export type Item = { id: string; [key: string]: unknown };
export interface Settings { [key: string]: string }
export interface SeedContent {
  settings: Settings; projects: Item[]; skills: Item[]; services: Item[];
  testimonials: Item[]; posts: Item[]; experience: Item[]; process: Item[];
}
export function seedContent(): SeedContent {
  return {
    settings: {
      name: "Ahsan Labib Ramin",
      headline: "Full-Stack Web Developer",
      tagline: "Next.js, React, Node.js, Express.js & MongoDB — premium websites, web apps, dashboards and APIs.",
      about:
        "I am Ahsan Labib Ramin, a full-stack web developer from Netrokona, Bangladesh, and a Class 9 student at Netrokona Collectorate School. I completed the Programming Hero Complete Web Development Course (Batch 13) with a Certificate of Completion with Excellence. I build fast, premium, fully responsive websites and web applications — from school and business websites to dashboards, booking systems and REST APIs — with clean code and a polished user experience.",
      location: "Netrokona, Bangladesh",
      photo: "/profile.jpg",
      email: "ahsanramin25@gmail.com",
      phone: "01791709212",
      facebook: "https://www.facebook.com/ahsanramin25/",
      linkedin: "https://www.linkedin.com/in/ahsan-labib-ramin/",
      instagram: "https://www.instagram.com/ahsanramin25/",
      github: "https://github.com/ahsanramin",
      availability: "Available for freelance projects",
      availabilityEnabled: "yes",
    },
    projects: [
      { id: "netrokona-collectorate-school", title: "Netrokona Collectorate School", category: "School Website", description: "Premium English-only full-stack school website with online admission, notices, teachers, gallery, events, reviews and a complete admin dashboard.", longDescription: "A complete full-stack web application built for Netrokona Collectorate School: premium navy, emerald and gold design, online admission with document uploads, notice board, teacher profiles, photo gallery, achievements, events, articles, website reviews, Google sign-in and a role-based admin dashboard for managing every section of the site.", tech: "Next.js, TypeScript, React, Node.js, Express.js, MongoDB, Tailwind CSS", liveUrl: "https://netrokona-collectorate-school.vercel.app", githubUrl: "https://github.com/ahsanramin/Netrokona-Collectorate-School", image: "/projects/netrokona-collectorate-school.jpg", tier: "featured", order: "1", features: "Online admission with document uploads, Role-based admin dashboard, Notices, teachers, gallery & events, Website reviews with admin approval, Google sign-in", featured: "yes" },
      { id: "oasis-biam-laboratory-school", title: "Oasis Biam Laboratory School", category: "School Website", description: "Full-stack school web application with admission, notices, teachers, gallery and admin management.", longDescription: "A full-stack school management website with a public premium frontend and an admin dashboard for admission applications, notices, teachers, gallery and school content.", tech: "React, Node.js, Express.js, MongoDB, Tailwind CSS", liveUrl: "https://oasis-biam-laboratory-school.vercel.app", githubUrl: "https://github.com/ahsanramin/Oasis-Biam-Laboratory-School", image: "/projects/oasis-biam-laboratory-school.jpg", tier: "featured", order: "2", features: "Online admission system, Admin dashboard, Notices & teacher profiles, Photo gallery management", featured: "yes" },
      { id: "legalease", title: "LegalEase", category: "Web Application", description: "Legal services web application connecting clients with lawyers, with authentication and dashboards.", longDescription: "A full-stack legal services platform with role-based dashboards, service listings, booking flows and secure authentication.", tech: "React, Node.js, Express.js, MongoDB, Firebase Auth", liveUrl: "https://legalease-client-side.vercel.app", githubUrl: "https://github.com/ahsanramin/LEGALEASE-CLIENT-SIDE", image: "/projects/legalease.jpg", tier: "featured", order: "3", features: "Lawyer & client dashboards, Service listings and booking, Secure authentication, Role-based access", featured: "yes" },
      { id: "docappoint", title: "DocAppoint", category: "Booking System", description: "Doctor appointment booking application with doctor profiles, schedules and patient booking flow.", longDescription: "A doctor appointment system where patients can browse doctors, view availability and book appointments, with an admin side for managing doctors and bookings.", tech: "React, Node.js, Express.js, MongoDB, Tailwind CSS", liveUrl: "https://doc-appoint-client-one.vercel.app", githubUrl: "https://github.com/ahsanramin/DocAppoint-client", image: "/projects/docappoint.jpg", tier: "more", order: "4", features: "Doctor profiles & schedules, Patient appointment booking, Admin management panel", featured: "yes" },
      { id: "book-vibe", title: "BOOK-VIBE", category: "Web Application", description: "Book discovery and reading-list web application with search, details and wishlist features.", longDescription: "A book platform with catalog browsing, book detail pages, reading lists and wishlist management in a clean, responsive interface.", tech: "React, React Router, Tailwind CSS, JavaScript", liveUrl: "https://book-vibe-lime-delta.vercel.app/", githubUrl: "https://github.com/ahsanramin/BOOK-VIBE", image: "/projects/book-vibe.jpg", tier: "more", order: "5", features: "Book catalog & search, Reading list and wishlist, Book detail pages", featured: "no" },
      { id: "hero-io", title: "HERO.IO", category: "Web Application", description: "App store style web application with app listings, details, installation flow and charts.", longDescription: "An app-store experience with searchable app listings, detail pages, install/uninstall state and data visualisation.", tech: "React, React Router, Tailwind CSS, Recharts", liveUrl: "https://hero-io-jade.vercel.app/", githubUrl: "https://github.com/ahsanramin/HERO.IO", image: "/projects/hero-io.jpg", tier: "more", order: "6", features: "App listings & search, Install / uninstall flow, Data visualisation charts", featured: "no" },
      { id: "ahsans-portfolio", title: "Ahsan Labib Ramin — Portfolio", category: "Portfolio Website", description: "Premium full-stack portfolio with role-based dashboard, project image upload, blog, resume and contact inbox.", longDescription: "This portfolio: a separate Next.js client and Express server with Google and email sign-in, admin/editor/member roles, dashboard CRUD with image upload, blog, resume page and contact inbox, deployed live on Vercel.", tech: "Next.js, TypeScript, Tailwind CSS, Express.js, MongoDB, Better Auth", liveUrl: "https://ahsans-labib-ramin-portfolio.vercel.app", githubUrl: "https://github.com/ahsanramin/ahsans-portfolio", image: "/projects/ahsans-portfolio.jpg", tier: "more", order: "7", features: "Role-based admin dashboard, Project image upload, Google + email sign-in, Resume & contact inbox", featured: "no" },
    ],
    // Skills from Programming Hero Complete Web Development (Batch 13) certificate
    // — HTML, CSS, JavaScript, React.js, Next.js, Node.js, Express.js, MongoDB —
    // plus TypeScript and Tailwind CSS used in production projects.
    skills: [
      ["HTML", "Frontend", "Semantic, accessible page structure for production websites."],
      ["CSS", "Frontend", "Responsive layouts, animations and premium visual design."],
      ["JavaScript", "Frontend", "Interactive web applications and modern ES6+ development."],
      ["TypeScript", "Frontend", "Type-safe React, Next.js and Node.js codebases."],
      ["React.js", "Frontend", "Component-based interfaces, hooks, routing and state management."],
      ["Next.js", "Frontend", "Full-stack React apps with App Router, SSR and API routes."],
      ["Tailwind CSS", "Frontend", "Utility-first responsive design systems (Tailwind CSS v4)."],
      ["Node.js", "Backend", "Server-side JavaScript for APIs and full-stack applications."],
      ["Express.js", "Backend", "REST API servers with validation, auth and role-based access."],
      ["REST APIs", "Backend", "Designed and consumed REST APIs for dashboards and web apps."],
      ["Authentication & Roles", "Backend", "Email/password and Google sign-in with admin/editor/member roles."],
      ["MongoDB", "Database", "Document database design for content, users and applications."],
      ["Git & GitHub", "Tools", "Version control, repositories and collaborative workflows."],
      ["Vercel Deployment", "Tools", "Deploying and managing production client and server projects."],
    ].map(([name, category, description], i) => ({ id: `skill-${i + 1}`, name, category, description })),
    services: [
      { id: "svc-websites", title: "Premium Websites", icon: "🌐", description: "Fast, fully responsive, premium-design websites for businesses, schools, coaching centres and organisations.", deliverables: "Responsive premium design, Contact form & social links, SEO-friendly pages, Fast loading", price: "From ৳15,000" },
      { id: "svc-webapps", title: "Full-Stack Web Applications", icon: "🧩", description: "Complete web apps with authentication, role-based dashboards, databases and admin panels.", deliverables: "Authentication & user roles, Admin dashboard, Database design, Deployment included", price: "From ৳40,000" },
      { id: "svc-dashboards", title: "Dashboards & Admin Panels", icon: "📊", description: "Role-based admin dashboards to add, edit and delete content, manage users and view messages.", deliverables: "Add / edit / delete content, User & role management, Messages inbox, Search & filters", price: "From ৳25,000" },
      { id: "svc-apis", title: "Backend APIs", icon: "⚙️", description: "Secure REST APIs with Node.js, Express.js and MongoDB, validation and authentication.", deliverables: "REST API design, Authentication & validation, MongoDB integration, API documentation", price: "From ৳20,000" },
      { id: "svc-ecommerce", title: "E-commerce & Booking", icon: "🛒", description: "Online shops, catalogues, appointment and admission booking systems with order management.", deliverables: "Product / service catalogue, Booking or order flow, Admin order management, Mobile-friendly checkout experience", price: "From ৳35,000" },
      { id: "svc-school", title: "School & Coaching Systems", icon: "🏫", description: "School websites with online admission, notices, teachers, gallery, results and management tools.", deliverables: "Online admission, Notices & teachers, Gallery & events, Admin dashboard", price: "From ৳25,000" },
      { id: "svc-bugfix", title: "Bug Fixing & Features", icon: "🛠️", description: "React / Next.js bug fixing, performance optimisation, responsive fixes and new feature development.", deliverables: "Bug diagnosis & fix, Responsive layout fixes, Performance optimisation, Code cleanup", price: "From ৳3,000" },
      { id: "svc-redesign", title: "Redesign & Optimisation", icon: "🎨", description: "Modern premium redesigns that load fast, look stunning on every device and convert visitors.", deliverables: "Modern premium UI, Dark / light mode, Speed optimisation, Mobile-first responsive", price: "From ৳12,000" },
    ],
    testimonials: [],
    posts: [
      { id: "post-1", title: "How I Built a Premium Full-Stack School Website", slug: "premium-full-stack-school-website", excerpt: "The story behind the Netrokona Collectorate School website — design, dashboard, admission system and performance lessons.", body: "Building the Netrokona Collectorate School website taught me how much detail a real production site needs: a premium design that still loads fast on a normal Bangladesh connection, an admin dashboard the school can actually use, online admission with document uploads, and content that is always real and up to date.\n\nKey lessons: render the first screen first, keep animations rich but cheap to paint, cache public API responses, and verify the exact live flow after every deployment — not just a passing build.", date: "2026-12-10", tags: "Next.js, Full-Stack, Case Study" },
      { id: "post-2", title: "Role-Based Dashboards: Admin, Editor and Viewer", slug: "role-based-dashboards", excerpt: "Why every content-managed website needs roles, and how to enforce them on the server — not just hide buttons.", body: "A dashboard without roles is an accident waiting to happen. In my projects I use three roles: admin (full control including users and deletes), editor (create and edit content) and viewer (read-only).\n\nThe important part: permissions are enforced in the API on the server. Hiding a delete button in the UI is not security — the server must reject the request.", date: "2026-12-10", tags: "Security, Dashboard, Node.js" },
      { id: "post-3", title: "My Journey: Programming Hero Batch 13 to Real Clients", slug: "programming-hero-journey", excerpt: "From learning HTML and JavaScript to shipping production websites used by a real school.", body: "I completed the Programming Hero Complete Web Development Course (Batch 13) with a Certificate of Completion with Excellence, learning HTML, CSS, JavaScript, React.js, Next.js, Node.js, Express.js and MongoDB.\n\nThe biggest jump came from building real projects: a complete school website with an admin dashboard, booking systems and full-stack applications. Real users teach you what tutorials cannot.", date: "2026-12-10", tags: "Journey, Learning, Career" },
    ],
    experience: [
      { id: "exp-1", title: "Lead Developer — Netrokona Collectorate School Website", organization: "Netrokona Collectorate School", period: "2026 — Present", type: "Experience", description: "Designed, built and deployed a premium English-only full-stack school website with online admission, admin dashboard, notices, teachers, gallery and reviews. I have also built education-management workflows including admission, results, routine and student-portal features.", link: "/projects/netrokona-collectorate-school", linkLabel: "View the project" },
      { id: "exp-2", title: "Full-Stack Web Developer (Freelance)", organization: "Self-employed", period: "2026 — Present", type: "Experience", description: "Building premium websites, web applications, dashboards and APIs with Next.js, React, Node.js, Express.js and MongoDB for schools, businesses and individuals." },
      { id: "edu-1", title: "Complete Web Development Course — Certificate of Completion with Excellence", organization: "Programming Hero (Batch 13)", period: "2026", type: "Education", description: "HTML, CSS, JavaScript, React.js, Next.js, Node.js, Express.js and MongoDB." },
      { id: "edu-2", title: "Class 9 Student", organization: "Netrokona Collectorate School, Netrokona", period: "Present", type: "Education", description: "Secondary school student in Netrokona, Bangladesh, building production web applications alongside studies." },
    ],
    process: [
      { id: "step-1", step: "01", title: "Discovery", description: "We discuss your goals, pages, features and timeline. You get a clear scope and price before any work starts.", deliverables: "Project scope, Feature list, Timeline & price" },
      { id: "step-2", step: "02", title: "Design", description: "Premium, responsive design in your brand colours — reviewed with you before development.", deliverables: "Homepage design, Mobile layout, Design revisions" },
      { id: "step-3", step: "03", title: "Development", description: "Clean full-stack development with dashboard, authentication and database where needed. Progress updates throughout.", deliverables: "Working website / app, Admin dashboard, Content setup" },
      { id: "step-4", step: "04", title: "Launch & Support", description: "Deployment, live testing on real devices, and handover guidance so you can manage everything yourself.", deliverables: "Live deployment, Live-flow testing, Handover guidance" },
    ],
  };
}
