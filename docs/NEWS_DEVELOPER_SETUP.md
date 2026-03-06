# News Page - Developer Access & Setup Guide

## 1. OBTAINING ACCESS

### 1.1 Prerequisites
- GitHub account with verified email
- Access to DeskNet GitHub repository
- Node.js 18+ installed locally
- Git configured with SSH keys

### 1.2 Access Request Process

#### Step 1: Request Repository Access
1. Navigate to the DeskNet repository settings
2. Go to **Collaborators** section
3. Request access from repository owner
4. Provide your GitHub username and justification (e.g., "News content management")
5. Wait for approval (typically 24-48 hours)

#### Step 2: Get Local Environment Setup
```bash
# Clone repository
git clone git@github.com:desknet/platform.git
cd platform

# Install dependencies
npm install

# Create local environment file
cp .env.example .env.local
```

#### Step 3: Configure Environment Variables
```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key
DATABASE_URL=your_database_connection_string
JWT_SECRET=your_jwt_secret
```

#### Step 4: Run Development Server
```bash
npm run dev
# Application runs on http://localhost:3000
```

### 1.3 User Role Assignment in Development

#### Admin Setup (One-time)
```sql
-- Connect to your development database
INSERT INTO user_roles (user_id, role, assigned_at, assigned_by)
VALUES ('your-user-id-here', 'admin', NOW(), 'system-admin');
```

#### Assign Content Creator Role
```sql
INSERT INTO user_roles (user_id, role, assigned_at, assigned_by)
VALUES ('content-creator-user-id', 'creator', NOW(), 'admin-user-id');
```

## 2. DEVELOPMENT WORKFLOW

### 2.1 Creating New Content

#### Via Admin Dashboard (UI)
1. Navigate to `/admin/news`
2. Click "New Article"
3. Fill in article form:
   - Title
   - Excerpt
   - Category (Company, Industry, Community, Product)
   - Content (Rich text editor with formatting)
   - Featured image upload
   - Author name
4. Save as draft or publish
5. Article appears on news page

#### Via API (Programmatic)
```javascript
// POST /api/news
const newArticle = {
  title: "New IT Skill Trends 2026",
  excerpt: "Discover the fastest-growing IT skills in 2026...",
  content: "Full article content here...",
  category: "Industry",
  featured_image_url: "https://...",
  author_id: "authenticated-user-id",
  status: "draft" // or "published"
};

const response = await fetch('/api/news', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify(newArticle)
});
```

### 2.2 Editing Existing Content

#### Via Dashboard
1. Navigate to `/admin/news`
2. Click "View All Articles"
3. Find article and click "Edit"
4. Modify content
5. Save draft or publish changes

#### Via API
```javascript
// PUT /api/news/:id
const updates = {
  title: "Updated Title",
  content: "Updated content..."
};

const response = await fetch('/api/news/article-id', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify(updates)
});
```

### 2.3 Publishing Articles

#### Draft to Published
```javascript
// PUT /api/news/:id/publish
const response = await fetch('/api/news/article-id/publish', {
  method: 'PUT',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
// Article now visible on public news page
```

#### Scheduling Publishing
```javascript
// Schedule article for future date
const response = await fetch('/api/news', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    // ... article data ...
    status: 'scheduled',
    publish_date: '2026-02-01T09:00:00Z'
  })
});
```

## 3. PERMISSION VALIDATION

### 3.1 Frontend Permission Checks

#### Protecting Admin Routes
```typescript
// middleware.ts
import { middleware } from '@/lib/auth';

export async function newsAdminMiddleware(request: Request) {
  const session = await auth();
  const userRole = session?.user?.role;

  // Only admins and managers can access admin routes
  const allowedRoles = ['admin', 'manager'];
  
  if (!session || !allowedRoles.includes(userRole)) {
    return new Response('Unauthorized', { status: 403 });
  }
}
```

#### Component-Level Access Control
```typescript
// components/news-admin-panel.tsx
'use client';

import { useSession } from 'next-auth/react';

export function NewsAdminPanel() {
  const { data: session } = useSession();
  
  const canEdit = ['creator', 'manager', 'admin'].includes(session?.user?.role);
  const canDelete = ['manager', 'admin'].includes(session?.user?.role);
  const canPublish = ['manager', 'admin'].includes(session?.user?.role);

  if (!canEdit) {
    return <p>You don't have permission to manage articles</p>;
  }

  return (
    <div>
      {/* Article management UI */}
      {canDelete && <DeleteButton />}
      {canPublish && <PublishButton />}
    </div>
  );
}
```

### 3.2 Backend Permission Checks

#### API Route Protection
```typescript
// app/api/news/route.ts
import { auth } from '@/lib/auth';

export async function POST(request: Request) {
  const session = await auth();
  
  // Check authentication
  if (!session) {
    return new Response('Unauthorized', { status: 401 });
  }

  // Check role-based permission
  const allowedRoles = ['creator', 'manager', 'admin'];
  if (!allowedRoles.includes(session.user.role)) {
    return new Response('Forbidden', { status: 403 });
  }

  // Process article creation
  const data = await request.json();
  
  // Create article with author ID
  const article = await createArticle({
    ...data,
    author_id: session.user.id
  });

  return Response.json(article, { status: 201 });
}
```

## 4. DATABASE MANAGEMENT

### 4.1 Local Database Setup

#### Using Supabase Local Development
```bash
# Install Supabase CLI
npm install -g supabase

# Link to project
supabase link --project-ref your-project-ref

# Pull database schema
supabase db pull

# Create migration for news tables
supabase migration new create_news_tables

# Apply migrations
supabase migration up
```

#### Running Database Seeds
```bash
# Seed test data
npm run db:seed

# Clear database
npm run db:reset
```

### 4.2 Viewing Data

#### Via Supabase Dashboard
1. Go to https://app.supabase.com
2. Select your project
3. Navigate to **SQL Editor**
4. Query articles table

#### Via CLI
```bash
# View articles
supabase db execute "SELECT * FROM articles LIMIT 10"

# View user roles
supabase db execute "SELECT users.email, user_roles.role FROM users JOIN user_roles"
```

## 5. TESTING CHANGES

### 5.1 Local Testing

#### Start Development Server
```bash
npm run dev
# Navigate to http://localhost:3000/news
```

#### Test as Different User Roles
```typescript
// Simulate different roles in localStorage during development
localStorage.setItem('test_role', 'admin'); // or 'creator', 'engineer'

// Then reload page to see role-specific UI
```

#### Manual Test Cases
- [ ] View published articles as public user
- [ ] Cannot access admin panel without login
- [ ] Creator can create but not publish articles
- [ ] Manager can publish articles
- [ ] Admin can delete articles
- [ ] Comments appear after submission
- [ ] Images upload correctly
- [ ] Search functionality works
- [ ] Categories filter properly
- [ ] Newsletter signup captures email

### 5.2 Automated Testing

#### Run Test Suite
```bash
npm run test

# Run specific test file
npm run test -- news.test.ts

# Test with coverage
npm run test:coverage
```

#### Example Test
```typescript
// __tests__/news.test.ts
describe('News API', () => {
  it('should create article as creator', async () => {
    const token = await getCreatorToken();
    
    const response = await fetch('/api/news', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({
        title: 'Test Article',
        content: 'Test content',
        category: 'Company'
      })
    });

    expect(response.status).toBe(201);
    const article = await response.json();
    expect(article.status).toBe('draft');
  });
});
```

## 6. DEPLOYMENT

### 6.1 Creating a Pull Request

#### Branch Convention
```bash
# Create feature branch
git checkout -b feature/news-improvements

# Make changes and commit
git add .
git commit -m "feat: add news article management features"

# Push branch
git push origin feature/news-improvements

# Create PR on GitHub
# → Set title, description, and request reviewers
```

#### PR Template
```markdown
## Description
Brief explanation of changes

## Type of Change
- [ ] New feature
- [ ] Bug fix
- [ ] Content update
- [ ] Documentation

## Testing Done
- [ ] Manual testing completed
- [ ] Automated tests pass
- [ ] Cross-browser tested

## Permissions Affected
- [ ] Admin only
- [ ] Manager+ required
- [ ] All users
```

### 6.2 Review & Approval Process

1. **Code Review**: At least 1 maintainer reviews code
2. **Test Verification**: Automated tests pass
3. **Security Check**: Security team reviews permissions
4. **Approval**: Maintainer approves PR
5. **Merge**: PR merged to main branch
6. **Deploy**: Automatic deployment to staging
7. **Production**: Manual promotion to production

### 6.3 Deployment Checklist

- [ ] PR approved and merged
- [ ] All tests passing
- [ ] Database migrations applied
- [ ] Environment variables configured
- [ ] Staging deployment successful
- [ ] Staging tested thoroughly
- [ ] Production deployment scheduled
- [ ] Monitoring alerts configured
- [ ] Rollback plan documented

## 7. COMMON ISSUES & TROUBLESHOOTING

### Issue: "Unauthorized" Error on API Calls
**Solution**: Ensure JWT token is valid and included in Authorization header
```javascript
headers: {
  'Authorization': `Bearer ${token}` // Include space between Bearer and token
}
```

### Issue: Image Upload Fails
**Solution**: Check file size (< 500KB) and format (JPEG/WebP)
```bash
# Optimize image
convert image.jpg -quality 80 -resize 1200x675 optimized.jpg
```

### Issue: Draft Article Not Saving
**Solution**: Check user role has 'creator' or higher permission
```javascript
const role = session?.user?.role;
console.log('[v0] User role:', role); // Should be creator, manager, or admin
```

### Issue: Search Not Finding Articles
**Solution**: Ensure articles are published (status = 'published') not draft
```sql
SELECT * FROM articles WHERE status = 'published' AND title ILIKE '%search-term%';
```

## 8. USEFUL COMMANDS

```bash
# Start development
npm run dev

# Run tests
npm run test

# Build for production
npm run build

# Check linting
npm run lint

# Format code
npm run format

# Database operations
npm run db:push      # Apply migrations
npm run db:seed      # Seed test data
npm run db:reset     # Reset database

# View logs
npm run logs:dev     # Development logs
npm run logs:prod    # Production logs
```

## 9. SUPPORT & RESOURCES

- **Documentation**: `/docs/NEWS_PAGE_STRATEGY.md`
- **Code Repository**: `github.com/desknet/platform`
- **Issue Tracker**: GitHub Issues
- **Team Chat**: Slack #engineering-news
- **Contact**: news@desknet.com

---

**Last Updated**: January 2026
**Next Review**: Quarterly
