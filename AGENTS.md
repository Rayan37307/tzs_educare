# AGENTS.md - TZS Educare Development Guide

This document provides guidelines for AI agents working on the TZS Educare codebase.

## Project Overview

- **Type**: Expo/React Native mobile application (iOS, Android, Web)
- **Language**: TypeScript (strict mode enabled)
- **Package Manager**: pnpm (use `pnpm` commands, not npm)
- **Framework**: Expo SDK 54 with Expo Router
- **Backend**: Firebase (Firestore, Storage, Auth)
- **State**: React hooks (useState, useEffect)

---

## Build Commands

### Development
```bash
pnpm start         # Start Expo development server
pnpm android      # Run on Android emulator/device
pnpm ios          # Run on iOS simulator
pnpm web          # Run in web browser
```

### Linting & Type Checking
```bash
pnpm lint         # Run ESLint with Expo config
```

### Note on Testing
**There are currently no tests in this project.** If adding tests:
- Use Jest (Expo default)
- Place tests alongside components with `.test.tsx` or `.spec.tsx` extension
- Run a single test: `pnpm test -- <test-file-path>` or `pnpm test -- --testPathPattern="filename"`

---

## Code Style Guidelines

### TypeScript
- **Strict mode enabled** in `tsconfig.json` - do not disable strict checks
- Use TypeScript interfaces for all data types (see `lib/firestore.ts` for examples)
- Avoid `any` type - use `unknown` if type is truly unknown
- Use proper typing for Firebase error handling:
  ```typescript
  } catch (error: unknown) {
    if (error instanceof Error) {
      // handle error
    }
  }
  ```

### Naming Conventions
- **Components**: PascalCase (e.g., `LoginScreen`, `StudentCard`)
- **Functions/variables**: camelCase (e.g., `handleLogin`, `studentList`)
- **Constants**: SCREAMING_SNAKE_CASE for config values
- **Interfaces**: PascalCase with descriptive names (e.g., `Student`, `Payment`)
- **Files**: camelCase with .tsx/.ts extension (e.g., `login.tsx`, `firestore.ts`)

### Imports
- Use absolute imports with `@/` prefix (configured in tsconfig.json):
  ```typescript
  import { auth } from "@/firebase";
  import { Student } from "@/lib/firestore";
  ```
- Order imports: React -> external libs -> internal imports -> styles
- Group imports by type with blank lines between groups

### React Native Components
- Use `StyleSheet.create()` for all styles (not inline objects for repeated styles)
- Use `Platform.OS` or `Platform.select()` for platform-specific code
- Use `KeyboardAvoidingView` for input screens
- Always handle loading states with disabled buttons

### Error Handling
- Use `Alert.alert()` for user-facing errors
- Use `console.error()` for logging (with meaningful messages)
- Always wrap async operations in try/catch with finally for cleanup
- Example pattern:
  ```typescript
  try {
    setLoading(true);
    await someAsyncOperation();
  } catch (error: unknown) {
    console.error("Operation failed:", error);
    Alert.alert("Error", "User-friendly message");
  } finally {
    setLoading(false);
  }
  ```

### Firebase Patterns
- Use Firestore Timestamp for date fields:
  ```typescript
  import { Timestamp } from "firebase/firestore";
  // When saving:
  field: Timestamp.fromDate(dateObj)
  // When reading:
  date: doc.data().dateField?.toDate()
  ```
- Use collection references at module level (see `lib/firestore.ts`)
- Always validate data before writing to Firestore

### Expo Router
- Use file-based routing in `app/` directory
- Route groups use parentheses: `(auth)`, `(tabs)`
- Use `_layout.tsx` for shared layouts
- Default export screen components

---

## Project Structure

```
├── app/                    # Expo Router pages
│   ├── (auth)/            # Auth routes (login)
│   ├── (tabs)/            # Tab-based routes
│   └── _layout.tsx        # Root layout
├── lib/
│   └── firestore.ts       # Firestore operations & types
├── firebase.ts            # Firebase initialization
├── eslint.config.js       # ESLint configuration
├── tsconfig.json          # TypeScript configuration
└── package.json           # Dependencies
```

---

## Common Patterns

### Forms
```typescript
const [field, setField] = useState("");
const handleSubmit = async () => {
  if (!field.trim()) {
    Alert.alert("Error", "Please enter field");
    return;
  }
  // proceed with operation
};
```

### Lists with async data
```typescript
const [data, setData] = useState<Type[]>([]);
useEffect(() => {
  const fetchData = async () => {
    const result = await getData();
    setData(result);
  };
  fetchData();
}, []);
```

---

## What NOT To Do

- Do NOT commit Firebase credentials or API keys
- Do NOT use `npm` - use `pnpm` only
- Do NOT disable TypeScript strict mode
- Do NOT use `any` type unless absolutely necessary
- Do NOT commit `node_modules/` or `dist/` directories
- Do NOT create files outside the documented structure without reason

---

## Useful VS Code Extensions

- ESLint
- Prettier
- Expo Tools
- TypeScript Vue Plugin (for JSX support)
