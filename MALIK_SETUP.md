# Setup Instructions for Malik

## Getting Started

```bash
# Clone the repository
git clone [repo-url]
git checkout malik-work

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# (API keys will be provided via Slack/Email)

# Generate Prisma client
npx prisma generate

# Run development server
npm run dev
```

## Your Working Branch
- Branch name: `malik-work`
- Always work in this branch
- Push changes daily

## Key Directories
- `/src/builder/` - Website builder components
- `/src/app/api/` - API endpoints
- `/src/app/(user)/dashboard/sites/[siteId]/builder/` - Builder page

## Development Rules
1. Create new files rather than heavily modifying existing ones
2. Use descriptive commit messages
3. Don't modify payment or auth code
4. Test locally before pushing

## Questions?
Reach out via Slack/Email