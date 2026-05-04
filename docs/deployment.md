# Deployment Guide

This project is a static frontend application, meaning it has no backend server requirements (like Node.js or Python). It consists solely of HTML, CSS, and JS. 

## Deploying to Vercel (Recommended)
Vercel is incredibly fast for deploying static sites.

1. Ensure your code is pushed to a GitHub repository.
2. Go to [Vercel.com](https://vercel.com) and log in.
3. Click **Add New** -> **Project**.
4. Import your GitHub repository.
5. In the configuration settings, set the **Root Directory** to `web-simulator/`.
6. Click Deploy.

## Deploying to GitHub Pages
1. Go to your repository on GitHub.
2. Click **Settings** -> **Pages**.
3. Under Build and deployment, choose "Deploy from a branch".
4. Select the `main` branch and the `/` root folder (Note: to use standard GH pages, you might need to move the contents of `web-simulator` to the root, or use a GitHub action to deploy specifically from the `web-simulator` folder).
5. Save and wait 2 minutes for the site to go live.
