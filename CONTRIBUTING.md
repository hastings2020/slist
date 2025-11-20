# Contributing to Voice Shopping List

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Focus on constructive feedback
- Respect different viewpoints

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported
2. Use the bug report template
3. Include:
   - Steps to reproduce
   - Expected behavior
   - Actual behavior
   - Screenshots if applicable
   - Environment (browser, OS, device)

### Suggesting Features

1. Check if the feature has been suggested
2. Describe the feature clearly
3. Explain why it would be useful
4. Provide examples of how it would work

### Pull Requests

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Write tests if applicable
5. Update documentation
6. Commit your changes: `git commit -m 'Add amazing feature'`
7. Push to your fork: `git push origin feature/amazing-feature`
8. Open a Pull Request

## Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/slist.git
cd slist

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your AWS credentials

# Run development server
npm run dev
```

## Coding Standards

### TypeScript

- Use TypeScript for all new code
- Define proper types and interfaces
- Avoid `any` type when possible
- Use strict mode

### React Components

```typescript
// Use functional components with hooks
export default function MyComponent({ prop }: Props) {
  const [state, setState] = useState<Type>(initialValue);

  return (
    <div>
      {/* Component JSX */}
    </div>
  );
}
```

### File Naming

- Components: PascalCase (`VoiceInput.tsx`)
- Utilities: camelCase (`storeCategorization.ts`)
- Hooks: camelCase with 'use' prefix (`useShoppingList.ts`)
- Types: index.ts in types directory

### Code Style

- Use Prettier for formatting
- Follow ESLint rules
- Use meaningful variable names
- Add comments for complex logic
- Keep functions small and focused

### Git Commits

```bash
# Good commit messages
git commit -m "Add voice command parsing for location updates"
git commit -m "Fix swipe gesture on mobile devices"
git commit -m "Update store categorization logic for organic items"

# Bad commit messages
git commit -m "fix bug"
git commit -m "update"
git commit -m "WIP"
```

## Testing

```bash
# Type checking
npm run type-check

# Linting
npm run lint

# Build test
npm run build
```

### Manual Testing Checklist

- [ ] Test on Chrome, Safari, Firefox
- [ ] Test on mobile devices
- [ ] Test voice input
- [ ] Test all CRUD operations
- [ ] Test authentication flow
- [ ] Test responsive design
- [ ] Test accessibility (keyboard navigation)

## Documentation

- Update README.md for new features
- Add JSDoc comments for complex functions
- Update type definitions
- Add examples for new functionality

## Areas for Contribution

### High Priority

- [ ] Unit tests for utilities
- [ ] Integration tests for API
- [ ] E2E tests with Playwright
- [ ] Improved error handling
- [ ] Loading states and skeletons
- [ ] Offline support
- [ ] Performance optimizations

### Medium Priority

- [ ] Shopping history analytics
- [ ] Price tracking integration
- [ ] Recipe-to-shopping-list
- [ ] Barcode scanning
- [ ] Multiple list support
- [ ] List templates

### Nice to Have

- [ ] Dark mode
- [ ] Multiple languages
- [ ] Voice feedback (text-to-speech)
- [ ] Store maps integration
- [ ] Calendar integration
- [ ] Meal planning

## Architecture Guidelines

### Frontend

- Keep components small and focused
- Use custom hooks for shared logic
- Implement proper error boundaries
- Follow React best practices
- Optimize for performance

### Backend

- Follow RESTful API design
- Implement proper error handling
- Use TypeScript for type safety
- Keep Lambda functions lightweight
- Follow AWS best practices

### Database

- Design efficient DynamoDB queries
- Use appropriate indexes
- Implement proper access patterns
- Consider costs and scaling

## Review Process

1. All PRs require review
2. Address review comments promptly
3. Keep PRs focused and small
4. Include tests when applicable
5. Update documentation
6. Ensure CI passes

## Questions?

- Open a GitHub issue
- Tag with `question` label
- Provide context and examples

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing! 🎉
