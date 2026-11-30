# BIDCAMP – Semester Project 2

BIDCAMP is an online auction platform developed as part of my Semester Project 2 in Front-End Development at Noroff.

The platform allows students to buy and sell items through online auctions, encouraging reuse and connections within the student community.

The application is built with a mobile-first approach, focusing on responsive design, accessibility, usability, and maintainable code.

## Live Website

[Visit BIDCAMP](https://sander12312.github.io/bidcamp-semester-project-2/)

## Features

### Guest Users

- Browse active auctions.
- Search for listings.
- Filter listings by category.
- Sort listings by newest or oldest.
- View auction details and image galleries.
- View bid history.

### Registered Users

- Register using a Noroff student email address.
- Log in and log out.
- View available credits.
- Create, edit, and delete their own auction listings.
- Place bids on other users' auctions.
- View their own listings and placed bids.
- Track the status of their bids.
- Update their profile bio, avatar, and banner.

## Technologies Used

- HTML5
- CSS3
- Tailwind CSS v4
- Vanilla JavaScript (ES Modules)
- Vite
- Noroff Auction API v2
- Figma
- Git and GitHub
- GitHub Actions
- GitHub Pages

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js 22 (22.12 or newer recommended)
- npm
- Git

### Installation

1. Clone the repository:

```bash
git clone https://github.com/Sander12312/bidcamp-semester-project-2.git
```

2. Navigate to the project directory:

```bash
cd bidcamp-semester-project-2
```

3. Install the dependencies:

```bash
npm install
```

### Environment Variables

The application uses the Noroff API v2.

Create a `.env` file in the root directory and add your Noroff API key:

```env
VITE_NOROFF_API_KEY=your_api_key_here
```

A valid Noroff API key is required for authenticated API requests.

The `.env` file is excluded from version control through `.gitignore`.

Note that Vite environment variables prefixed with `VITE_` are included in the client-side application and should not be used to store private credentials.

### Running the Project Locally

Start the Tailwind CSS watcher in one terminal:

```bash
npm run css:dev
```

Open a second terminal and start the Vite development server:

```bash
npm run dev
```

Open the local URL provided in the terminal.

The development URL includes the configured base path:

```text
http://localhost:5173/bidcamp-semester-project-2/
```

### Production Build

To generate a production build, run:

```bash
npm run css:build
npm run build
```

The production files will be generated in the `dist` directory.

To preview the production build locally:

```bash
npm run preview
```

## Project Structure

The application is organized into separate modules to improve readability, reusability, and maintainability.

```text
bidcamp-semester-project-2/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── public/
│   └── images/
├── src/
│   ├── css/
│   └── js/
│       ├── api/
│       ├── auth/
│       ├── components/
│       ├── pages/
│       ├── main.js
│       └── router.js
├── index.html
├── vite.config.mjs
├── package.json
├── .gitignore
└── README.md
```

The project follows principles such as:

- DRY (Don't Repeat Yourself)
- KISS (Keep It Simple)
- Separation of Concerns
- Mobile-first development
- Reusable components

## Design and Accessibility

The application was designed in Figma before and during development.

The design focuses on:

- Responsive layouts for mobile and desktop.
- Consistent typography and color usage.
- Reusable interface components.
- Semantic HTML.
- Accessible forms and navigation.
- Keyboard interaction and visible focus states.
- Loading, error, and success feedback.

## Deployment

BIDCAMP is hosted on GitHub Pages.

GitHub Actions automatically builds and deploys the application when changes are pushed to the `main` branch.

The deployment workflow includes:

- Installing project dependencies.
- Building Tailwind CSS.
- Generating the Vite production build.
- Creating a fallback for SPA routing.
- Publishing the production files to GitHub Pages.

The Noroff API key is provided during the build process through GitHub Secrets.

## Current Limitations

- Notifications are not currently implemented.
- The create and edit listing forms support one image URL at a time.
- The auction details page supports galleries containing multiple images returned by the API.

## Project Links

- [Live Website](https://sander12312.github.io/bidcamp-semester-project-2/)
- [GitHub Repository](https://github.com/Sander12312/bidcamp-semester-project-2)
- [Figma Design](https://www.figma.com/design/oLcA9s561cyvMSCanFt6Pz/Semester-project-2?node-id=1-3&p=f&t=BA5vAg3JRbRWui9B-0)
- [Project Management – GitHub Projects](https://github.com/users/Sander12312/projects/7/views/1?system_template=kanban)
- [Noroff API Documentation](https://docs.noroff.dev/)

## AI Usage

ChatGPT was used as a learning and development assistant throughout the project.

Further information about AI-assisted development, code generation, troubleshooting, and learning outcomes is documented in the AI usage log.

## Acknowledgements

This project was developed as part of Semester Project 2 in the Front-End Development programme at Noroff.
