# FG-ToolWatcher Frontend

SolidJS and TypeScript renderer for the FG-ToolWatcher desktop client. The Python desktop host and backend are maintained separately.

## Development

```powershell
npm ci
npm run dev
```

## Production build

```powershell
npm run build
```

The Vite build is written to `dist/`. The current services still include mock data while the backend integration is being developed.
