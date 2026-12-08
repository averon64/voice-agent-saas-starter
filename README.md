# AI Voice Agents SaaS

## Project Overview

Build & Deploy AI Voice Agents for Receptionists, Car Repair Shops, Restaurants & Healthcare | Next.js, LLM & Supabase

In this full-stack AI SaaS tutorial, you’ll learn how to create and deploy powerful AI Voice Agents for real businesses using Next.js, LLMs, and Supabase.

We’ll build AI-powered voice assistants that can handle customer conversations, answer questions, manage appointments, and automate business workflows for industries like:

- Receptionist & Front Desk Services
- Car Repair & Auto Service Shops
- Restaurants & Table Booking Systems
- Healthcare & Patient Management

## In this project, you’ll learn how to:

- Build AI Voice Agents with modern LLMs
- Create real-time voice conversations
- Integrate Supabase for authentication & database
- Manage appointments and customer data
- Deploy a scalable AI SaaS application
- Build a modern frontend with Next.js
- Handle AI prompts, workflows, and business logic
- Create reusable AI agent systems for multiple industries

This tutorial is perfect for developers, SaaS founders, freelancers, and anyone interested in building AI-powered business applications.

## 💻 Tech Stack:

- Next.js
- Supabase
- OpenAI Realtime API
- Tailwind CSS
- TypeScript
- Full-Stack SaaS Architecture

## Instruction

Kindly follow the following Instructions to run the project in your system and install the necessary requirements

#### Install Vs Code Editor

```
  GET: VsCode Editor
  URL: https://code.visualstudio.com/download
```

#### NodeJs & NPM Version

```
  NodeJs: 20 / LATEST
  URL: https://nodejs.org/en/download
```

#### Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Copy `.env.example` to `.env.local` and fill in these values from your project's API settings:
   - `NEXT_PUBLIC_SUPABASE_URL`: the project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: the anon (or publishable) key
   - `SUPABASE_SERVICE_ROLE_KEY`: the service role (or secret) key. Keep it private; it bypasses all access rules.
3. In the Supabase dashboard, open the SQL Editor, paste in the contents of `supabase/schema.sql` and run it
4. Optional: under Authentication > URL Configuration, add `http://localhost:3000/**` to the redirect URLs, so the confirmation email signs new users straight in. Without it, users confirm their email and then log in themselves.

The OpenAI key in `.env.local` is only needed for the voice agent.

#### Run the project

1. Install the dependencies: `npm install`
2. Start the dev server with `npm run dev`
3. Open http://localhost:3000/signup to create your account, then confirm it from the email Supabase sends

#### Try the voice agent

1. Add your OpenAI API key to `.env.local` as `OPENAI_API_KEY`. Calls use the `gpt-realtime` model unless you set `OPENAI_REALTIME_MODEL`.
2. In the dashboard, create an agent, open it and press **Start call**. Allow microphone access when the browser asks.
3. After the call, its transcript is under **Conversations**, and anything the agent booked is under **Appointments**.

Test calls hang up automatically after 10 minutes.

#### Add the widget to a website

1. In the dashboard, open **Widget**, choose the agent that answers, list the websites allowed to show it, and save.
2. Press **Open preview** to try it, then copy the embed code into your site.
3. In production, set `NEXT_PUBLIC_APP_URL` to the app's public `https://` address. The embed code uses it, and browsers only allow microphone access on secure pages.

Each business's widget can start up to 30 calls an hour, to keep OpenAI costs in check.
