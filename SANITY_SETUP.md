# Sanity CMS Dashboard Setup Guide

Your editing dashboard is now configured to work with Sanity! Here's how to complete the setup:

## Required Environment Variables

Add these environment variables to your `.env.local` file:

```bash
# Sanity Configuration
NEXT_PUBLIC_SANITY_PROJECT_ID=your_sanity_project_id
NEXT_PUBLIC_SANITY_DATASET=production
SANITY_API_TOKEN=your_sanity_api_token_with_write_permissions

# Auth Configuration (if not already set)
AUTH_SECRET=your_auth_secret
AUTH_GOOGLE_ID=your_google_oauth_client_id  
AUTH_GOOGLE_SECRET=your_google_oauth_client_secret

# Database Configuration (if not already set)
DATABASE_URL=your_database_url

# Next.js Configuration
NEXTAUTH_URL=http://localhost:3000
```

## Getting Your Sanity Credentials

### 1. Sanity Project ID and Dataset
- Go to [sanity.io](https://sanity.io) and log in
- Create a new project or use an existing one
- Copy your Project ID from the project dashboard
- Use `production` as your dataset name (or `development` for testing)

### 2. Sanity API Token
- In your Sanity project dashboard, go to "API" > "Tokens"
- Click "Add API token"
- Give it a name like "Ave Builder Token"
- Set permissions to "Editor" (read + write)
- Copy the generated token

## Features Now Available

✅ **Dashboard**: Visit `/dashboard` to manage all your sites
✅ **Site Creation**: Create new sites with templates (Portfolio, Blog, Business)
✅ **Visual Builder**: Edit sites with the visual builder at `/builder?siteId=xxx`
✅ **Real-time Saving**: All changes are saved to your Sanity database
✅ **User Authentication**: Sites are tied to authenticated users
✅ **Publishing**: Publish/unpublish sites
✅ **Page Management**: Create and edit multiple pages per site

## API Endpoints

The following API endpoints are now available:

- `GET /api/builder` - Get all sites for authenticated user
- `GET /api/builder?siteId=xxx` - Get specific site with pages
- `GET /api/builder?siteId=xxx&pageId=yyy` - Get specific page
- `POST /api/builder` - Create new site or page
- `PUT /api/builder` - Update site or page
- `DELETE /api/builder?id=xxx&type=site` - Delete site
- `DELETE /api/builder?id=xxx&type=page` - Delete page

## Usage

1. **Start the development server**: `npm run dev`
2. **Sign in**: Go to `/auth/login` and sign in with your account
3. **Access Dashboard**: Visit `/dashboard` to see your sites
4. **Create a Site**: Click "New Site" and fill out the form
5. **Edit Your Site**: Click "Edit" on any site to open the visual builder
6. **Save Changes**: Use the "Save" button in the builder to persist changes
7. **Publish**: Use the "Publish" button in the dashboard to make your site live

## Troubleshooting

- **Authorization Errors**: Make sure your Sanity API token has write permissions
- **Site Not Loading**: Check that your Sanity Project ID and dataset are correct
- **Save Errors**: Verify your API token is valid and hasn't expired

## Schema Structure

Your Sanity studio now includes these schemas:
- **Site**: Main site document with settings and page references
- **Page**: Individual pages with sections array
- **Sections**: Hero, About, Services, Portfolio, Testimonials, Contact, Blog, Custom

All data is automatically structured according to these schemas when you use the visual builder. 