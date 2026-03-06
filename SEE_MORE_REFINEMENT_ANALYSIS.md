# See More Button Feature - Refinement Analysis & Solutions

## Current Implementation Issues

### 1. **Data Truncation Without Expansion Controls**
**Problem:** Text is truncated with `line-clamp-2` in cards but there's no expandable/collapsible mechanism to reveal full content.

**Location:** `/app/find-engineers/page.tsx` (line 464)
```tsx
<p className="text-muted-foreground text-sm line-clamp-2 leading-relaxed">
  {engineer.bio || 'Experienced engineer ready to take on new challenges.'}
</p>
```

**Impact:** Users cannot see complete bio information even after attempting to interact with the card.

---

### 2. **Profile Picture Loading Issues**
**Problems:**
- Inconsistent property names across components (e.g., `photoFile`, `profilePicture`, `photo_file`)
- No fallback mechanism if image URL is invalid
- No loading state for images
- Missing error handling for CORS or broken images

**Affected Areas:**
- `/app/admin/page.tsx` (line 97)
- `/app/profile/[id]/page.tsx` (line 75)
- `/app/find-engineers/page.tsx` (line 427)

**Example Issue:**
```tsx
<img
  src={userData.photo_file || userData.photoFile || userData.profilePicture || "/placeholder.svg"}
  alt={`${userData.first_name || userData.firstName} ${userData.last_name || userData.lastName}`}
  className="w-20 h-20 rounded-full border-4 border-white object-cover"
/>
```
Missing: crossOrigin attribute, error handler, loading state

---

### 3. **Incomplete Data Fetch & Display**
**Problem:** Skills are truncated to first 3-4 items with "+X more" badge, but no expandable list to show all skills.

**Location:** `/app/find-engineers/page.tsx` (lines 472-484)
```tsx
{engineer.skills?.slice(0, 4).map((skill) => (...))}
{(engineer.skills?.length || 0) > 4 && (
  <span className="px-3 py-1 bg-secondary/50...">
    +{(engineer.skills?.length || 0) - 4}
  </span>
)}
```

**Impact:** Users see hint that more skills exist but cannot view them on card without navigating to full profile.

---

### 4. **Conditional Rendering Logic Gaps**
**Problem:** Several components rely on localStorage but don't validate data structure before rendering.

**Location:** `/app/admin/page.tsx` (lines 85-102)
```tsx
// Data is fetched, but skills array structure is not validated
{userData.skills && userData.skills.length > 0 && (
  // Assumes skills is array, but could be string
  {userData.skills.slice(0, 3).map(...)}
)}
```

**Risk:** Crashes if data structure doesn't match expected format.

---

### 5. **UI Layout Constraints Preventing Full Display**
**Problems:**
- Cards have fixed heights with overflow hidden
- Multiple `line-clamp-*` classes hide content
- No modal/drawer to show expanded information
- Responsive design may collapse content on mobile

**Example:** `/app/find-engineers/page.tsx`
```tsx
<p className="text-muted-foreground text-sm line-clamp-2">
  {engineer.bio || '...'} // Only 2 lines visible
</p>
```

---

## Required Solutions

### Solution 1: Implement Expandable Bio Section
Create a state-controlled expandable bio that reveals full text on interaction.

```tsx
const [expandedEngineer, setExpandedEngineer] = useState<string | null>(null)

// In card:
<div className="px-6 pb-4">
  <p className={`text-muted-foreground text-sm leading-relaxed ${
    expandedEngineer === engineer.id ? '' : 'line-clamp-2'
  }`}>
    {engineer.bio || 'Experienced engineer ready to take on new challenges.'}
  </p>
  {engineer.bio && (
    <button
      onClick={() => setExpandedEngineer(
        expandedEngineer === engineer.id ? null : engineer.id
      )}
      className="text-primary hover:text-primary/80 text-sm font-medium mt-2"
    >
      {expandedEngineer === engineer.id ? 'See less' : 'See more'}
    </button>
  )}
</div>
```

---

### Solution 2: Robust Image Loading with Error Handling
Implement image loading states and error fallbacks.

```tsx
const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({})

const getImageUrl = (engineer: Engineer) => {
  return engineer.profilePicture || engineer.photoFile || null
}

const handleImageError = (engineerId: string) => {
  setImageErrors(prev => ({ ...prev, [engineerId]: true }))
}

// In render:
{getImageUrl(engineer) && !imageErrors[engineer.id] ? (
  <img
    src={getImageUrl(engineer)}
    alt={`${engineer.firstName} ${engineer.lastName}`}
    crossOrigin="anonymous"
    onError={() => handleImageError(engineer.id)}
    className="w-16 h-16 rounded-xl object-cover ring-2 ring-border"
  />
) : (
  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center ring-2 ring-border">
    <span className="text-xl font-bold text-primary">
      {engineer.firstName?.charAt(0)}{engineer.lastName?.charAt(0)}
    </span>
  </div>
)}
```

---

### Solution 3: Expandable Skills List
Show all skills with expand/collapse functionality instead of "+X more" badge.

```tsx
const [expandedSkills, setExpandedSkills] = useState<Record<string, boolean>>({})

// In card:
<div className="px-6 pb-4">
  <div className="flex flex-wrap gap-2">
    {engineer.skills?.slice(
      0, 
      expandedSkills[engineer.id] ? engineer.skills.length : 4
    ).map((skill) => (
      <span
        key={skill}
        className="skill-badge px-3 py-1 bg-secondary text-secondary-foreground text-xs rounded-full font-medium"
      >
        {skill}
      </span>
    ))}
  </div>
  {(engineer.skills?.length || 0) > 4 && (
    <button
      onClick={() => setExpandedSkills(prev => ({
        ...prev,
        [engineer.id]: !prev[engineer.id]
      }))}
      className="text-primary hover:text-primary/80 text-xs font-medium mt-2"
    >
      {expandedSkills[engineer.id]
        ? 'Show less'
        : `+${engineer.skills!.length - 4} more skills`
      }
    </button>
  )}
</div>
```

---

### Solution 4: Data Validation Utilities
Create helper functions to validate and normalize data before rendering.

```tsx
// utils/dataValidation.ts
export const normalizeSkills = (skills: any): string[] => {
  if (!skills) return []
  if (typeof skills === 'string') return skills.split(',').map(s => s.trim()).filter(Boolean)
  if (Array.isArray(skills)) return skills.map(s => String(s).trim()).filter(Boolean)
  return []
}

export const getEngineerName = (engineer: any): string => {
  return `${engineer.firstName || engineer.first_name || 'Engineer'} ${engineer.lastName || engineer.last_name || ''}`
}

export const getProfileImage = (engineer: any): string | null => {
  return engineer.profilePicture || engineer.photoFile || engineer.photo_file || null
}
```

---

### Solution 5: Modal/Drawer for Full Profile Preview
Add expandable modal or drawer for complete information without navigation.

```tsx
// Create EngineerCardModal component
export function EngineerCardModal({ engineer, isOpen, onClose }: Props) {
  return (
    <dialog
      open={isOpen}
      className="w-full max-w-2xl mx-auto rounded-2xl bg-card border border-border p-8"
    >
      <div className="space-y-6">
        {/* Full Profile Image */}
        <div className="flex items-start gap-6">
          <img
            src={getProfileImage(engineer) || '/placeholder.svg'}
            alt={getEngineerName(engineer)}
            className="w-24 h-24 rounded-xl object-cover"
          />
          <div>
            <h2 className="text-2xl font-bold">{getEngineerName(engineer)}</h2>
            <p className="text-primary">{engineer.title}</p>
          </div>
        </div>

        {/* Complete Bio */}
        <div>
          <h3 className="font-semibold mb-2">About</h3>
          <p className="text-muted-foreground leading-relaxed">{engineer.bio}</p>
        </div>

        {/* All Skills */}
        <div>
          <h3 className="font-semibold mb-3">All Skills</h3>
          <div className="flex flex-wrap gap-2">
            {normalizeSkills(engineer.skills).map(skill => (
              <span key={skill} className="px-3 py-1 bg-secondary rounded-full text-sm">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-xl"
        >
          Close
        </button>
      </div>
    </dialog>
  )
}
```

---

### Solution 6: Improved Card Layout with Scroll Container
For long content, use scrollable sections instead of clamping.

```tsx
<div className="px-6 pb-4 max-h-24 overflow-y-auto">
  <p className="text-muted-foreground text-sm leading-relaxed">
    {engineer.bio || 'Experienced engineer ready to take on new challenges.'}
  </p>
</div>
```

---

## Implementation Priority

1. **High Priority:**
   - Add crossOrigin and error handling to all image elements
   - Implement expandable "See More" for bio text
   - Add data validation utilities

2. **Medium Priority:**
   - Implement expandable skills list
   - Create modal for full profile preview
   - Normalize data property access

3. **Low Priority:**
   - Add image loading skeleton states
   - Implement scroll containers for long content
   - Add animation transitions

---

## Testing Checklist

- [ ] Images load correctly and display fallback on error
- [ ] Bio text expands and collapses smoothly
- [ ] All skills are visible when expanded
- [ ] Modal displays complete information correctly
- [ ] Mobile responsiveness maintained during expansion
- [ ] No console errors for missing properties
- [ ] CORS issues resolved with crossOrigin attribute
- [ ] Fallback avatars display with correct initials
- [ ] Performance is not impacted by expanded content
- [ ] Accessibility: keyboard navigation works for all interactive elements
