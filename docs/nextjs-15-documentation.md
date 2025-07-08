TITLE: Fetching Data with fetch in Next.js Server Component
DESCRIPTION: Shows how to use the native `fetch` API within an `async` Server Component in Next.js to retrieve data from an external API. The data is fetched before the component renders.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/02-data-fetching/01-fetching.mdx#_snippet_0

LANGUAGE: tsx
CODE:

```
export default async function Page() {
  const data = await fetch('https://api.example.com/...').then((res) =>
    res.json()
  )

  return <></>
}
```

LANGUAGE: jsx
CODE:

```
export default async function Page() {
  const data = await fetch('https://api.example.com/...').then((res) =>
    res.json()
  )

  return <></>
}
```

---

TITLE: Displaying Static Image in Next.js with JSX
DESCRIPTION: Demonstrates how to use the `next/image` component to display an image located in the `public` directory. The `src` prop references the image path relative to the base URL, which maps to the `public` folder.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/06-optimizing/11-static-assets.mdx#_snippet_0

LANGUAGE: jsx
CODE:

```
import Image from 'next/image'

export function Avatar({ id, alt }) {
  return <Image src={`/avatars/${id}.png`} alt={alt} width="64" height="64" />
}

export function AvatarOfMe() {
  return <Avatar id="me" alt="A portrait of me" />
}
```

---

TITLE: Creating the Root Page Component in Next.js
DESCRIPTION: This snippet demonstrates how to create the main page component for the root route (`/`) in a Next.js App Router application. By adding a `page.js` or `page.tsx` file inside the `app` directory and exporting a default React component, you define the UI that will be rendered for the root URL.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/01-routing/01-defining-routes.mdx#_snippet_0

LANGUAGE: tsx
CODE:

```
export default function Page() {
  return <h1>Hello, Next.js!</h1>
}
```

LANGUAGE: jsx
CODE:

```
export default function Page() {
  return <h1>Hello, Next.js!</h1>
}
```

---

TITLE: Navigating Programmatically with useRouter (TSX)
DESCRIPTION: Demonstrates how to import and use the `useRouter` hook in a Client Component written in TSX. It shows how to get the router instance and use its `push` method to navigate to a new route (`/dashboard`) when a button is clicked. Requires the `'use client'` directive.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/02-api-reference/04-functions/use-router.mdx#_snippet_0

LANGUAGE: tsx
CODE:

```
'use client'

import { useRouter } from 'next/navigation'

export default function Page() {
  const router = useRouter()

  return (
    <button type="button" onClick={() => router.push('/dashboard')}>
      Dashboard
    </button>
  )
}
```

---

TITLE: Fixing useEffect in Next.js Component with 'use client'
DESCRIPTION: This code shows the corrected approach to using the `useEffect` hook. By adding the `'use client'` directive at the top of the file, the component is marked as a Client Component, enabling the use of client-side React hooks.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/errors/react-client-hook-in-server-component.mdx#_snippet_1

LANGUAGE: jsx
CODE:

```
'use client'

import { useEffect } from 'react'

export default function Example() {
  useEffect(() => {
    console.log('in useEffect')
  })
  return <p>Hello world</p>
}
```

---

TITLE: Creating Basic Root Layout (Next.js App Router)
DESCRIPTION: Defines the fundamental `app/layout.tsx` or `app/layout.js` file, which serves as the root layout for all routes in the `app` directory. It includes the necessary `<html>` and `<body>` tags and accepts the `children` prop to render nested content.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/11-upgrading/04-app-router-migration.mdx#_snippet_1

LANGUAGE: tsx
CODE:

```
export default function RootLayout({
  // Layouts must accept a children prop.
  // This will be populated with nested layouts or pages
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

LANGUAGE: jsx
CODE:

```
export default function RootLayout({
  // Layouts must accept a children prop.
  // This will be populated with nested layouts or pages
  children,
}) {
  return (
    <html lang="en">
      <body>{children}</body>
</html>
  )
}
```

---

TITLE: Defining Dynamic Route Segment - Next.js App Router
DESCRIPTION: Defines a dynamic route segment using square brackets. The folder name inside brackets becomes a parameter accessible in the page/layout/route.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/01-getting-started/02-project-structure.mdx#_snippet_11

LANGUAGE: convention
CODE:

```
[folder]
```

---

TITLE: Linking to Dynamic Routes with Link (App Router)
DESCRIPTION: Demonstrates creating links to dynamic routes in the App Router by using template literals for the `href` prop of the `next/link` component when rendering a list of items such as blog posts.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/02-api-reference/01-components/link.mdx#_snippet_9

LANGUAGE: jsx
CODE:

```
import Link from 'next/link'

function Page({ posts }) {
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </li>
      ))}
    </ul>
  )
}
```

---

TITLE: Running Next.js Development Server
DESCRIPTION: These commands start the Next.js development server locally. Choose the command corresponding to the package manager used in your project (npm, yarn, pnpm, or bun). The server typically runs on http://localhost:3000.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/packages/create-next-app/templates/default-tw/js/README-template.md#_snippet_0

LANGUAGE: bash
CODE:

```
npm run dev
```

LANGUAGE: bash
CODE:

```
yarn dev
```

LANGUAGE: bash
CODE:

```
pnpm dev
```

LANGUAGE: bash
CODE:

```
bun dev
```

---

TITLE: Link href with String Value
DESCRIPTION: Illustrates the basic and common usage of the required `href` prop with a string value specifying the target path for navigation.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/02-api-reference/01-components/link.mdx#_snippet_2

LANGUAGE: jsx
CODE:

```
<Link href="/dashboard">Dashboard</Link>
```

---

TITLE: Defining Nested Route Segment - Next.js App Router
DESCRIPTION: Defines a standard route segment by creating a folder. Nested folders create nested routes.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/01-getting-started/02-project-structure.mdx#_snippet_9

LANGUAGE: convention
CODE:

```
folder
```

---

TITLE: Create Home Page (app/page)
DESCRIPTION: Create the home page component in `app/page.tsx` or `app/page.js`. This file defines the content that will be rendered when a user visits the root URL (`/`) of your application.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/01-getting-started/01-installation.mdx#_snippet_5

LANGUAGE: tsx
CODE:

```
export default function Page() {
  return <h1>Hello, Next.js!</h1>
}
```

LANGUAGE: jsx
CODE:

```
export default function Page() {
  return <h1>Hello, Next.js!</h1>
}
```

---

TITLE: Creating Next.js App Interactively with create-next-app - Bash
DESCRIPTION: Use these commands to start the interactive `create-next-app` process, which guides you through project setup with prompts for options like TypeScript.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/packages/create-next-app/README.md#_snippet_0

LANGUAGE: bash
CODE:

```
npx create-next-app@latest
# or
yarn create next-app
# or
pnpm create next-app
# or
bunx create-next-app
```

---

TITLE: Running Next.js Development Server (Bash)
DESCRIPTION: This snippet shows how to start the local development server for a Next.js project using different package managers (npm, yarn, pnpm, bun). The command `run dev` executes the script defined in the project's `package.json`.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/packages/create-next-app/templates/default-tw/ts/README-template.md#_snippet_0

LANGUAGE: bash
CODE:

```
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

---

TITLE: Run Next.js Development Server with npm
DESCRIPTION: Start the Next.js development server using npm. This command compiles the application and makes it available locally, usually at http://localhost:3000, enabling hot-reloading for development.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/examples/cms-prismic/README.md#_snippet_5

LANGUAGE: bash
CODE:

```
npm run dev
```

---

TITLE: Running Development Server (Bash)
DESCRIPTION: Provides commands to install project dependencies (`npm install` or `yarn install`) and start the Next.js development server (`npm run dev` or `yarn dev`).
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/examples/cms-contentful/README.md#_snippet_4

LANGUAGE: bash
CODE:

```
npm install
npm run dev

# or

yarn install
yarn dev
```

---

TITLE: Defining Static Metadata Object in Next.js
DESCRIPTION: Illustrates how to export a static `metadata` object with basic fields like `title` and `description` from a `layout.js` or `page.js` file to define static metadata.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/02-api-reference/04-functions/generate-metadata.mdx#_snippet_1

LANGUAGE: tsx
CODE:

```
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '...',
  description: '...',
}

export default function Page() {}
```

LANGUAGE: jsx
CODE:

```
export const metadata = {
  title: '...',
  description: '...',
}

export default function Page() {}
```

---

TITLE: Defining the Required Root Layout in Next.js
DESCRIPTION: This snippet shows how to define the mandatory root layout component in Next.js's App Router. Located at the top level `app/layout.tsx` or `app/layout.js`, this component wraps the entire application, must include `<html>` and `<body>` tags, and accepts the `children` prop for rendering the rest of the application's content.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/01-routing/03-layouts-and-templates.mdx#_snippet_1

LANGUAGE: tsx
CODE:

```
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {/* Layout UI */}
        <main>{children}</main>
      </body>
    </html>
  )
}
```

LANGUAGE: jsx
CODE:

```
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {/* Layout UI */}
        <main>{children}</main>
      </body>
    </html>
  )
}
```

---

TITLE: Implementing Interactive Counter Component with use client
DESCRIPTION: This snippet demonstrates a basic interactive counter component in Next.js. It uses the "use client" directive to mark the module as a Client Component, enabling the use of React hooks like useState for managing state and handling user interactions via event listeners (onClick). This allows the component to update dynamically in the browser.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/03-rendering/03-client-components.mdx#_snippet_0

LANGUAGE: TSX
CODE:

```
'use client'

import { useState } from 'react'

export default function Counter() {
  const [count, setCount] = useState(0)

  return (
    <div>
      <p>You clicked {count} times</p>
      <button onClick={() => setCount(count + 1)}>Click me</button>
    </div>
  )
}
```

LANGUAGE: JSX
CODE:

```
'use client'

import { useState } from 'react'

export default function Counter() {
  const [count, setCount] = useState(0)

  return (
    <div>
      <p>You clicked {count} times</p>
      <button onClick={() => setCount(count + 1)}>Click me</button>
    </div>
  )
}
```

---

TITLE: Defining a Shared Dashboard Layout in Next.js
DESCRIPTION: This snippet demonstrates how to create a shared layout component for a specific route segment in Next.js's App Router. The component is defined in `layout.tsx` or `layout.js`, accepts a `children` prop representing the nested content (page or layout), and includes shared UI elements like a navigation bar.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/01-routing/03-layouts-and-templates.mdx#_snippet_0

LANGUAGE: tsx
CODE:

```
export default function DashboardLayout({
  children, // will be a page or nested layout
}: {
  children: React.ReactNode
}) {
  return (
    <section>
      {/* Include shared UI here e.g. a header or sidebar */}
      <nav></nav>

      {children}
    </section>
  )
}
```

LANGUAGE: jsx
CODE:

```
export default function DashboardLayout({
  children, // will be a page or nested layout
}) {
  return (
    <section>
      {/* Include shared UI here e.g. a header or sidebar */}
      <nav></nav>

      {children}
    </section>
  )
}
```

---

TITLE: Using Next.js Image with Local Image (App Router, JSX)
DESCRIPTION: Shows how to use the `next/image` component with a local image file imported directly in the App Router (`app/page.js`). Next.js automatically determines `width`, `height`, `blurDataURL`, and `placeholder` from the imported file, preventing layout shift.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/06-optimizing/01-images.mdx#_snippet_1

LANGUAGE: jsx
CODE:

```
import Image from 'next/image'
import profilePic from './me.png'

export default function Page() {
  return (
    <Image
      src={profilePic}
      alt="Picture of the author"
      // width={500} automatically provided
      // height={500} automatically provided
      // blurDataURL="data:..." automatically provided
      // placeholder="blur" // Optional blur-up while loading
    />
  )
}
```

---

TITLE: Displaying an Image with Next.js Image Component - JSX
DESCRIPTION: Renders an image using the Next.js `Image` component. It specifies the source path, alternative text, intrinsic dimensions (width and height), marks it for priority loading, and applies a CSS class.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/examples/blog/pages/photos.mdx#_snippet_1

LANGUAGE: jsx
CODE:

```
<Image
  src="/images/photo2.jpg"
  alt="Photo"
  width={1125}
  height={750}
  priority
  className="next-image"
/>
```

---

TITLE: Starting Next.js Development Server
DESCRIPTION: These commands initiate the Next.js development server, making the application accessible locally. You can use npm, yarn, pnpm, or bun depending on your preferred package manager.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/packages/create-next-app/templates/default-tw-empty/ts/README-template.md#_snippet_0

LANGUAGE: bash
CODE:

```
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

---

TITLE: Using the Link Component in Next.js
DESCRIPTION: Demonstrates the basic usage of the `<Link>` component from `next/link` to navigate to another route. It wraps content and takes an `href` prop specifying the destination path.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/01-routing/04-linking-and-navigating.mdx#_snippet_0

LANGUAGE: tsx
CODE:

```
import Link from 'next/link'

export default function Page() {
  return <Link href="/dashboard">Dashboard</Link>
}
```

LANGUAGE: jsx
CODE:

```
import Link from 'next/link'

export default function Page() {
  return <Link href="/dashboard">Dashboard</Link>
}
```

---

TITLE: Handling Form Submission with Server Actions (Next.js)
DESCRIPTION: Demonstrates how to use a Server Action directly in the `action` prop of an HTML `<form>` element in Next.js. The Server Action automatically receives the `FormData` object, allowing direct access to form field values without client-side state management.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/02-data-fetching/03-server-actions-and-mutations.mdx#_snippet_3

LANGUAGE: tsx
CODE:

```
export default function Page() {
  async function createInvoice(formData: FormData) {
    'use server'

    const rawFormData = {
      customerId: formData.get('customerId'),
      amount: formData.get('amount'),
      status: formData.get('status'),
    }

    // mutate data
    // revalidate cache
  }

  return <form action={createInvoice}>...</form>
}
```

LANGUAGE: jsx
CODE:

```
export default function Page() {
  async function createInvoice(formData) {
    'use server'

    const rawFormData = {
      customerId: formData.get('customerId'),
      amount: formData.get('amount'),
      status: formData.get('status'),
    }

    // mutate data
    // revalidate cache
  }

  return <form action={createInvoice}>...</form>
}
```

---

TITLE: Rendering Client Components within Server Layouts (TSX/JSX)
DESCRIPTION: Demonstrates how to structure a layout component in Next.js App Router. The main layout remains a Server Component by default, while interactive elements like a search bar are imported and rendered as Client Components. This pattern helps reduce the amount of JavaScript sent to the client.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/03-rendering/04-composition-patterns.mdx#_snippet_10

LANGUAGE: TSX
CODE:

```
// SearchBar is a Client Component
import SearchBar from './searchbar'
// Logo is a Server Component
import Logo from './logo'

// Layout is a Server Component by default
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav>
        <Logo />
        <SearchBar />
      </nav>
      <main>{children}</main>
    </>
  )
}
```

LANGUAGE: JSX
CODE:

```
// SearchBar is a Client Component
import SearchBar from './searchbar'
// Logo is a Server Component
import Logo from './logo'

// Layout is a Server Component by default
export default function Layout({ children }) {
  return (
    <>
      <nav>
        <Logo />
        <SearchBar />
      </nav>
      <main>{children}</main>
    </>
  )
}
```

---

TITLE: Invoking Server Action with onClick in Next.js
DESCRIPTION: Demonstrates how to call a Server Action (incrementLike) from a client component's onClick event handler. Uses useState to update the UI based on the action's result. Requires the incrementLike action to be defined elsewhere.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/02-data-fetching/03-server-actions-and-mutations.mdx#_snippet_14

LANGUAGE: tsx
CODE:

```
'use client'

import { incrementLike } from './actions'
import { useState } from 'react'

export default function LikeButton({ initialLikes }: { initialLikes: number }) {
  const [likes, setLikes] = useState(initialLikes)

  return (
    <>
      <p>Total Likes: {likes}</p>
      <button
        onClick={async () => {
          const updatedLikes = await incrementLike()
          setLikes(updatedLikes)
        }}
      >
        Like
      </button>
    </>
  )
}
```

LANGUAGE: jsx
CODE:

```
'use client'

import { incrementLike } from './actions'
import { useState } from 'react'

export default function LikeButton({ initialLikes }) {
  const [likes, setLikes] = useState(initialLikes)

  return (
    <>
      <p>Total Likes: {likes}</p>
      <button
        onClick={async () => {
          const updatedLikes = await incrementLike()
          setLikes(updatedLikes)
        }}
      >
        Like
      </button>
    </>
  )
}
```

---

TITLE: Configure Regex Negative Lookahead Matcher (JS)
DESCRIPTION: Uses a regular expression within the `matcher` array to exclude specific paths (like API routes, static files, etc.) from triggering the Middleware.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/01-routing/14-middleware.mdx#_snippet_2

LANGUAGE: js
CODE:

```
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*),'
  ],
}
```

---

TITLE: Using revalidatePath in a Route Handler (JavaScript)
DESCRIPTION: Demonstrates using `revalidatePath` within a Next.js Route Handler (`app/api/revalidate/route.js`) using JavaScript. It reads a `path` query parameter from the request and calls `revalidatePath` to invalidate the specified path's cache.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/02-api-reference/04-functions/revalidatePath.mdx#_snippet_7

LANGUAGE: js
CODE:

```
import { revalidatePath } from 'next/cache'

export async function GET(request) {
  const path = request.nextUrl.searchParams.get('path')

  if (path) {
    revalidatePath(path)
    return Response.json({ revalidated: true, now: Date.now() })
  }

  return Response.json({
    revalidated: false,
    now: Date.now(),
    message: 'Missing path to revalidate',
  })
}
```

---

TITLE: Defining Next.js Page Component with params and searchParams (TSX)
DESCRIPTION: Defines a Next.js page component using TypeScript, accepting `params` for dynamic route segments and `searchParams` for URL query parameters. It demonstrates accessing these props to render simple UI.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/02-api-reference/02-file-conventions/page.mdx#_snippet_0

LANGUAGE: tsx
CODE:

```
export default function Page({
  params,
  searchParams,
}: {
  params: { slug: string }
  searchParams: { [key: string]: string | string[] | undefined }
}) {
  return <h1>My Page</h1>
}
```

---

TITLE: Defining Environment Variables in .env
DESCRIPTION: This snippet shows a basic `.env` file structure for defining environment variables. Next.js automatically loads variables from `.env*` files into `process.env` for use in server-side code.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/07-configuring/03-environment-variables.mdx#_snippet_0

LANGUAGE: txt
CODE:

```
DB_HOST=localhost
DB_USER=myuser
DB_PASS=mypassword
```

---

TITLE: Defining Static and Dynamic Metadata in Next.js
DESCRIPTION: Demonstrates the two primary ways to define metadata in Next.js Server Components: exporting a static `metadata` object or an asynchronous `generateMetadata` function.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/02-api-reference/04-functions/generate-metadata.mdx#_snippet_0

LANGUAGE: tsx
CODE:

```
import type { Metadata } from 'next'

// either Static metadata
export const metadata: Metadata = {
  title: '...',
}

// or Dynamic metadata
export async function generateMetadata({ params }) {
  return {
    title: '...',
  }
}
```

LANGUAGE: jsx
CODE:

```
// either Static metadata
export const metadata = {
  title: '...',
}

// or Dynamic metadata
export async function generateMetadata({ params }) {
  return {
    title: '...',
  }
}
```

---

TITLE: Importing Variable Google Font (Inter) in Next.js App Router
DESCRIPTION: Demonstrates how to import and use a variable Google Font like Inter in the root layout file (`app/layout.tsx` or `app/layout.js`) for the App Router. The font is loaded using `next/font/google` and applied to the `<html>` element. Variable fonts do not require specifying a weight.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/06-optimizing/03-fonts.mdx#_snippet_0

LANGUAGE: tsx
CODE:

```
import { Inter } from 'next/font/google'

// If loading a variable font, you don't need to specify the font weight
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={inter.className}>
      <body>{children}</body>
    </html>
  )
}
```

LANGUAGE: jsx
CODE:

```
import { Inter } from 'next/font/google'

// If loading a variable font, you don't need to specify the font weight
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
})

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.className}>
      <body>{children}</body>
    </html>
  )
}
```

---

TITLE: Generating Static Params for Multiple Segments (TSX)
DESCRIPTION: Demonstrates using `generateStaticParams` to return an array of objects with multiple properties (`category`, `product`) to define static paths for nested dynamic segments, enabling static generation for routes like `/products/a/1`, `/products/b/2`, etc., using TypeScript.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/02-api-reference/04-functions/generate-static-params.mdx#_snippet_3

LANGUAGE: TSX
CODE:

```
export function generateStaticParams() {
  return [
    { category: 'a', product: '1' },
    { category: 'b', product: '2' },
    { category: 'c', product: '3' },
  ]
}

// Three versions of this page will be statically generated
// using the `params` returned by `generateStaticParams`
// - /products/a/1
// - /products/b/2
// - /products/c/3
export default function Page({
  params,
}: {
  params: { category: string; product: string }
}) {
  const { category, product } = params
  // ...
}
```

---

TITLE: Using useRouter for Client-Side Navigation (App Router)
DESCRIPTION: Demonstrates how to use the `useRouter` hook from `next/navigation` within a Client Component in the App Router to programmatically navigate to a different route when an event occurs, such as a button click.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/01-routing/07-redirecting.mdx#_snippet_4

LANGUAGE: tsx
CODE:

```
'use client'

import { useRouter } from 'next/navigation'

export default function Page() {
  const router = useRouter()

  return (
    <button type="button" onClick={() => router.push('/dashboard')}>
      Dashboard
    </button>
  )
}
```

LANGUAGE: jsx
CODE:

```
'use client'

import { useRouter } from 'next/navigation'

export default function Page() {
  const router = useRouter()

  return (
    <button type="button" onClick={() => router.push('/dashboard')}>
      Dashboard
    </button>
  )
}
```

---

TITLE: Setting Time-Based Revalidation for Route Segments in Next.js
DESCRIPTION: Explains how to apply time-based revalidation to all data requests within a specific layout or page segment by exporting a `revalidate` constant with a value in seconds.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/02-data-fetching/02-caching-and-revalidating.mdx#_snippet_5

LANGUAGE: JSX
CODE:

```
export const revalidate = 3600 // revalidate at most every hour
```

---

TITLE: Using next/link for Internal Navigation (Correct) - Next.js JSX
DESCRIPTION: This snippet shows the recommended and correct method for navigating to internal Next.js pages. It imports the `Link` component from `next/link` and wraps the anchor text with it, enabling client-side route transitions without full page reloads.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/errors/no-html-link-for-pages.mdx#_snippet_1

LANGUAGE: jsx
CODE:

```
import Link from 'next/link'

function Home() {
  return (
    <div>
      <Link href="/about">About Us</Link>
    </div>
  )
}

export default Home
```

---

TITLE: Generating Dynamic Metadata with generateMetadata in Next.js (TSX/JSX)
DESCRIPTION: This snippet shows how to use the asynchronous `generateMetadata` function to fetch data and dynamically generate metadata. It accesses route parameters and search parameters, fetches product data, and demonstrates how to extend parent metadata.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/06-optimizing/04-metadata.mdx#_snippet_1

LANGUAGE: tsx
CODE:

```
import type { Metadata, ResolvingMetadata } from 'next'

type Props = {
  params: { id: string }
  searchParams: { [key: string]: string | string[] | undefined }
}

export async function generateMetadata(
  { params, searchParams }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  // read route params
  const id = params.id

  // fetch data
  const product = await fetch(`https://.../${id}`).then((res) => res.json())

  // optionally access and extend (rather than replace) parent metadata
  const previousImages = (await parent).openGraph?.images || []

  return {
    title: product.title,
    openGraph: {
      images: ['/some-specific-page-image.jpg', ...previousImages],
    },
  }
}

export default function Page({ params, searchParams }: Props) {}
```

LANGUAGE: jsx
CODE:

```
export async function generateMetadata({ params, searchParams }, parent) {
  // read route params
  const id = params.id

  // fetch data
  const product = await fetch(`https://.../${id}`).then((res) => res.json())

  // optionally access and extend (rather than replace) parent metadata
  const previousImages = (await parent).openGraph?.images || []

  return {
    title: product.title,
    openGraph: {
      images: ['/some-specific-page-image.jpg', ...previousImages],
    },
  }
}

export default function Page({ params, searchParams }) {}
```

---

TITLE: Setting Priority for Above-the-Fold Images with Next.js Image (JavaScript)
DESCRIPTION: This snippet illustrates the use of the `priority` property to mark an image as high priority. Setting `priority` to `true` preloads the image and disables lazy loading, making it suitable for images visible above the fold or those identified as the Largest Contentful Paint (LCP) element. The default value is `false`.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/02-api-reference/01-components/image.mdx#_snippet_7

LANGUAGE: javascript
CODE:

```
priority={false} // {false} | {true}
```

---

TITLE: Linking with Static Paths using next/link
DESCRIPTION: This snippet demonstrates the basic usage of the `next/link` component for client-side navigation to static routes. It shows how to wrap anchor tags with `<Link>` and provide the target path via the `href` prop.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/03-pages/01-building-your-application/01-routing/03-linking-and-navigating.mdx#_snippet_0

LANGUAGE: JSX
CODE:

```
import Link from 'next/link'

function Home() {
  return (
    <ul>
      <li>
        <Link href="/">Home</Link>
      </li>
      <li>
        <Link href="/about">About Us</Link>
      </li>
      <li>
        <Link href="/blog/hello-world">Blog Post</Link>
      </li>
    </ul>
  )
}

export default Home
```

---

TITLE: Implementing Authentication Check in Next.js Server Action
DESCRIPTION: Shows how to perform an authentication check at the beginning of a Next.js Server Action to ensure the user is authorized before proceeding with the action's logic. This is a crucial security measure for protecting server-side operations.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/02-data-fetching/03-server-actions-and-mutations.mdx#_snippet_22

LANGUAGE: typescript
CODE:

```
'use server'

import { auth } from './lib'

export function addItem() {
  const { user } = auth()
  if (!user) {
    throw new Error('You must be signed in to perform this action')
  }

  // ...
}
```

---

TITLE: Generating Dynamic Image with ImageResponse in Next.js Route Handler (JSX)
DESCRIPTION: Imports ImageResponse from next/og and defines an asynchronous GET function for a Route Handler. It returns a new ImageResponse instance, rendering a simple div with text using JSX and inline styles, specifying image dimensions.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/06-optimizing/04-metadata.mdx#_snippet_10

LANGUAGE: jsx
CODE:

```
import { ImageResponse } from 'next/og'

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 128,
          background: 'white',
          width: '100%',
          height: '100%',
          display: 'flex',
          textAlign: 'center',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        Hello world!
      </div>
    ),
    {
      width: 1200,
      height: 600,
    }
  )
}
```

---

TITLE: Start Next.js Development Server
DESCRIPTION: Executes the command to start the Next.js development server using common Node.js package managers (npm, yarn, pnpm, or bun). The server typically runs on http://localhost:3000.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/packages/create-next-app/templates/app/js/README-template.md#_snippet_0

LANGUAGE: bash
CODE:

```
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

---

TITLE: Implementing Logout in Next.js App Router
DESCRIPTION: Shows a server action that utilizes the `deleteSession` function to remove the session cookie and then redirects the user to the login page after a successful logout.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/09-authentication/index.mdx#_snippet_18

LANGUAGE: ts
CODE:

```
import { cookies } from 'next/headers'
import { deleteSession } from '@/app/lib/session'

export async function logout() {
  deleteSession()
  redirect('/login')
}
```

LANGUAGE: js
CODE:

```
import { cookies } from 'next/headers'
import { deleteSession } from '@/app/lib/session'

export async function logout() {
  deleteSession()
  redirect('/login')
}
```

---

TITLE: Using React Suspense for Streaming in Next.js App Router
DESCRIPTION: This snippet demonstrates how to wrap potentially slow or asynchronous components (`PostFeed`, `Weather`) with React's `Suspense` component in a Next.js App Router page. It shows how to provide a fallback UI while the wrapped components are loading, enabling streaming server rendering and selective hydration.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/01-routing/06-loading-ui-and-streaming.mdx#_snippet_1

LANGUAGE: tsx
CODE:

```
import { Suspense } from 'react'
import { PostFeed, Weather } from './Components'

export default function Posts() {
  return (
    <section>
      <Suspense fallback={<p>Loading feed...</p>}>
        <PostFeed />
      </Suspense>
      <Suspense fallback={<p>Loading weather...</p>}>
        <Weather />
      </Suspense>
    </section>
  )
}
```

LANGUAGE: jsx
CODE:

```
import { Suspense } from 'react'
import { PostFeed, Weather } from './Components'

export default function Posts() {
  return (
    <section>
      <Suspense fallback={<p>Loading feed...</p>}>
        <PostFeed />
      </Suspense>
      <Suspense fallback={<p>Loading weather...</p>}>
        <Weather />
      </Suspense>
    </section>
  )
}
```

---

TITLE: Defining the Root Layout in Next.js
DESCRIPTION: This snippet demonstrates the mandatory root layout (app/layout.js or app/layout.tsx) for the Next.js App Router. It defines the essential <html> and <body> tags for the entire application. Like other layouts, it accepts and renders the `children` prop, which will contain the rest of the application's UI.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/02-api-reference/02-file-conventions/layout.mdx#_snippet_1

LANGUAGE: TSX
CODE:

```
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

LANGUAGE: JSX
CODE:

```
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

---

TITLE: Memoizing Data Fetching with React Cache (TS/JS)
DESCRIPTION: Defines an asynchronous function `getItem` that fetches data from a database. It uses `React.cache` to memoize the result based on the input `id`, ensuring that multiple calls with the same ID during a render pass only execute the database query once. This is useful for fetching data in multiple components without redundant queries.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/02-data-fetching/01-fetching.mdx#_snippet_3

LANGUAGE: TypeScript
CODE:

```
import { cache } from 'react'\n\nexport const getItem = cache(async (id: string) => {\n  const item = await db.item.findUnique({ id })\n  return item\n})
```

LANGUAGE: JavaScript
CODE:

```
import { cache } from 'react'\n\nexport const getItem = cache(async (id) => {\n  const item = await db.item.findUnique({ id })\n  return item\n})
```

---

TITLE: Marking Server Function with server-only
DESCRIPTION: Demonstrates how to add the `import 'server-only'` directive to a module containing server-only code. This import causes a build-time error if the module is ever imported into a Client Component, enforcing server-side usage.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/03-rendering/04-composition-patterns.mdx#_snippet_2

LANGUAGE: javascript
CODE:

```
import 'server-only'

export async function getData() {
  const res = await fetch('https://external-service.com/data', {
    headers: {
      authorization: process.env.API_KEY,
    },
  })

  return res.json()
}
```

---

TITLE: Accessing Dynamic Route Segments in Next.js Route Handler (TypeScript)
DESCRIPTION: This snippet shows how to access dynamic route parameters defined in the file path (e.g., `[slug]`) within a GET request handler in a Next.js Route Handler. The dynamic segment value is available on the `params` object passed as the second argument to the handler function.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/01-routing/13-route-handlers.mdx#_snippet_10

LANGUAGE: ts
CODE:

```
export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const slug = params.slug // 'a', 'b', or 'c'
}
```

---

TITLE: Calling useParams Hook
DESCRIPTION: Shows the basic syntax for calling the `useParams` hook in a Next.js Client Component. The hook is called without any arguments.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/02-api-reference/04-functions/use-params.mdx#_snippet_1

LANGUAGE: tsx
CODE:

```
const params = useParams()
```

---

TITLE: Using revalidatePath in a Route Handler (TypeScript)
DESCRIPTION: Demonstrates using `revalidatePath` within a Next.js Route Handler (`app/api/revalidate/route.ts`). It reads a `path` query parameter from the request and calls `revalidatePath` to invalidate the specified path's cache.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/02-api-reference/04-functions/revalidatePath.mdx#_snippet_6

LANGUAGE: ts
CODE:

```
import { revalidatePath } from 'next/cache'
import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const path = request.nextUrl.searchParams.get('path')

  if (path) {
    revalidatePath(path)
    return Response.json({ revalidated: true, now: Date.now() })
  }

  return Response.json({
    revalidated: false,
    now: Date.now(),
    message: 'Missing path to revalidate',
  })
}
```

---

TITLE: Basic Link Usage (App Router)
DESCRIPTION: Demonstrates importing and using the `next/link` component in an App Router page (`app/page.tsx`/`app/page.js`) for simple client-side navigation to `/dashboard`.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/02-api-reference/01-components/link.mdx#_snippet_0

LANGUAGE: tsx
CODE:

```
import Link from 'next/link'

export default function Page() {
  return <Link href="/dashboard">Dashboard</Link>
}
```

LANGUAGE: jsx
CODE:

```
import Link from 'next/link'

export default function Page() {
  return <Link href="/dashboard">Dashboard</Link>
}
```

---

TITLE: Fetching Data in Parallel with Promise.all in Next.js Page
DESCRIPTION: This snippet demonstrates how to fetch multiple data dependencies concurrently within a Next.js App Router page component. By defining the data fetching functions outside the component and using `Promise.all` to await their results, requests are initiated in parallel, reducing the total loading time compared to sequential `await` calls.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/02-data-fetching/01-fetching.mdx#_snippet_10

LANGUAGE: tsx
CODE:

```
import Albums from './albums'

async function getArtist(username: string) {
  const res = await fetch(`https://api.example.com/artist/${username}`)
  return res.json()
}

async function getAlbums(username: string) {
  const res = await fetch(`https://api.example.com/artist/${username}/albums`)
  return res.json()
}

export default async function Page({
  params: { username },
}: {
  params: { username: string }
}) {
  const artistData = getArtist(username)
  const albumsData = getAlbums(username)

  // Initiate both requests in parallel
  const [artist, albums] = await Promise.all([artistData, albumsData])

  return (
    <>
      <h1>{artist.name}</h1>
      <Albums list={albums} />
    </>
  )
}
```

LANGUAGE: jsx
CODE:

```
import Albums from './albums'

async function getArtist(username) {
  const res = await fetch(`https://api.example.com/artist/${username}`)
  return res.json()
}

async function getAlbums(username) {
  const res = await fetch(`https://api.example.com/artist/${username}/albums`)
  return res.json()
}

export default async function Page({ params: { username } }) {
  const artistData = getArtist(username)
  const albumsData = getAlbums(username)

  // Initiate both requests in parallel
  const [artist, albums] = await Promise.all([artistData, albumsData])

  return (
    <>
      <h1>{artist.name}</h1>
      <Albums list={albums} />
    </>
  )
}
```

---

TITLE: Defining Page File - Next.js App Router (JS/TS)
DESCRIPTION: Defines the unique UI for a route segment. Pages are the leaf nodes of the routing tree and render the final UI. Supported file extensions are .js, .jsx, and .tsx.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/01-getting-started/02-project-structure.mdx#_snippet_1

LANGUAGE: convention
CODE:

```
page
```

---

TITLE: Creating Tab Groups within a Parallel Route Slot (TSX/JSX)
DESCRIPTION: Illustrates how to create a tabbed interface within a parallel route slot (e.g., `@analytics`) by adding a nested `layout` file. This layout provides shared navigation (tabs) for pages within that specific slot, allowing independent navigation within the slot.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/01-routing/11-parallel-routes.mdx#_snippet_4

LANGUAGE: tsx
CODE:

```
import Link from 'next/link'

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav>
        <Link href="/page-views">Page Views</Link>
        <Link href="/visitors">Visitors</Link>
      </nav>
      <div>{children}</div>
    </>
  )
}
```

LANGUAGE: jsx
CODE:

```
import Link from 'next/link'

export default function Layout({ children }) {
  return (
    <>
      <nav>
        <Link href="/page-views">Page Views</Link>
        <Link href="/visitors">Visitors</Link>
      </nav>
      <div>{children}</div>
    </>
  )
}
```

---

TITLE: Setting Time-Based Revalidation for Fetch Requests in Next.js
DESCRIPTION: Shows how to configure time-based revalidation for an individual `fetch` request by setting the `next.revalidate` option to a value in seconds, controlling how often cached data is updated.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/02-data-fetching/02-caching-and-revalidating.mdx#_snippet_4

LANGUAGE: JavaScript
CODE:

```
fetch('https://...', { next: { revalidate: 3600 } }) // revalidate at most every hour
```

---

TITLE: Reading Request Headers with headers() in Next.js
DESCRIPTION: Demonstrates how to import and use the `headers()` function within a Next.js Server Component to access incoming HTTP request headers, such as the 'referer' header. The function returns a read-only Headers object.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/02-api-reference/04-functions/headers.mdx#_snippet_0

LANGUAGE: tsx
CODE:

```
import { headers } from 'next/headers'

export default function Page() {
  const headersList = headers()
  const referer = headersList.get('referer')

  return <div>Referer: {referer}</div>
}
```

LANGUAGE: jsx
CODE:

```
import { headers } from 'next/headers'

export default function Page() {
  const headersList = headers()
  const referer = headersList.get('referer')

  return <div>Referer: {referer}</div>
}
```

---

TITLE: Reading FormData in Next.js Route Handlers (TS/JS)
DESCRIPTION: This snippet demonstrates how to access and parse `FormData` from an incoming request body in a Next.js App Router Route Handler. It uses the standard `request.formData()` Web API method to retrieve form fields like 'name' and 'email' and returns them as a JSON response. Note that `formData` values are strings and may require validation or type conversion for non-string data.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/01-routing/13-route-handlers.mdx#_snippet_20

LANGUAGE: TypeScript
CODE:

```
export async function POST(request: Request) {
  const formData = await request.formData()
  const name = formData.get('name')
  const email = formData.get('email')
  return Response.json({ name, email })
}
```

LANGUAGE: JavaScript
CODE:

```
export async function POST(request) {
  const formData = await request.formData()
  const name = formData.get('name')
  const email = formData.get('email')
  return Response.json({ name, email })
}
```

---

TITLE: Implementing Optimistic Updates with useOptimistic (TSX)
DESCRIPTION: This example illustrates how to use the `useOptimistic` hook to immediately update the UI with a new message before the Server Action (`send`) completes. The `addOptimisticMessage` function is called right after the action is triggered, providing an optimistic state update.
SOURCE: https://github.com/vercel/next.js/blob/v14.3.0-canary.87/docs/02-app/01-building-your-application/02-data-fetching/03-server-actions-and-mutations.mdx#_snippet_12

LANGUAGE: tsx
CODE:

```
'use client'

import { useOptimistic } from 'react'
import { send } from './actions'

type Message = {
  message: string
}

export function Thread({ messages }: { messages: Message[] }) {
  const [optimisticMessages, addOptimisticMessage] = useOptimistic<
    Message[],
    string
  >(messages, (state, newMessage) => [...state, { message: newMessage }])

  const formAction = async (formData) => {
    const message = formData.get('message')
    addOptimisticMessage(message)
    await send(message)
  }

  return (
    <div>
      {optimisticMessages.map((m, i) => (
        <div key={i}>{m.message}</div>
      ))}
      <form action={formAction}>
        <input type="text" name="message" />
        <button type="submit">Send</button>
      </form>
    </div>
  )
}
```
