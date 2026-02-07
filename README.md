# Space Invaders

A web-based clone of the 1978 Taito Space Invaders arcade game, built with React, TypeScript, and HTML5 Canvas.

<p align="center">
  <img src="screenshots/menu.jpg" alt="Main menu" width="360" />
  <img src="screenshots/gameplay.jpg" alt="Gameplay" width="360" />
</p>

## Running Locally

**Prerequisites**: Node.js (v22+ recommended; managed via [mise](https://mise.jdx.dev/) if you have it installed)

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev

# Open http://localhost:3000 in your browser
```

**Controls**:
- Arrow keys: Move left/right
- Space: Fire (one bullet per press, unlimited concurrent bullets)
- P: Pause
- Enter: Start game / return to menu

## Other Commands

```bash
npm run build          # Production build to dist/
npm run check          # Run all checks (typecheck + lint + format + tests)
npm run test           # Run tests in watch mode
npm run test:run       # Single test pass
npm run test:coverage  # Test coverage report
```

## How This Was Made

This entire codebase — every line of game logic, every sprite pixel array, every test, every config file — was written by [Claude](https://claude.ai) (Anthropic's AI assistant, model Claude Opus 4.6) using [Claude Code](https://docs.anthropic.com/en/docs/claude-code), Anthropic's CLI tool for agentic coding.

The project was built in a single session on February 7, 2026. The human's role was to provide direction, play-test, and request adjustments. Claude handled all architecture decisions, implementation, debugging, and tooling setup.

The entire game — from `npm init` to a fully playable Space Invaders clone with 76 passing tests — was built from the following human prompts:

### Session 1: Planning

> I'd like to make a web based Space Invaders game with you. Please make it like the original style games. I'd like it to be React with TypeScript and use esbuild for making it. No need for server data storage, just something to serve the web assets. We're going to potentially add and modify things, so please make sure to set us up with good coding practices, linting, tests, etc.

Claude entered plan mode, explored architecture options, and produced a detailed implementation plan. The human approved the plan, and then:

### Session 2: Implementation

> Implement the following plan:
>
> *(the full implementation plan from session 1)*

> Sorry, boarding an airplane.

> Okay, I'm on a plane, not sure how good internet will be, but let's keep going.

> mise.toml should be in the repo

*Claude tried to run `node esbuild.build.mjs` directly to test the production build. The human rejected the tool call:*

> can you add a build command to our package.json and then I will auto approve the use of that.

> That is great! Please let me fire 1 bullet each time I press space, even if one is already going.

> One other note, it worked but printed (Dev server running at http://undefined:3000) when it started.

> commit this

*The repo didn't have git initialized yet, so Claude ran `git init` and then tried `git -C /Users/seanmacisaac/github/seanmacisaac/space_invaders status`. The human rejected the tool call:*

> no need to use -C

> It is a little hard, can you slow down both the initial speed and the rate of increase by a bit, and also start the aliens a bit higher up?

> commit this please

> Please add a good CLAUDE.md file with architecture, etc so future sessions will be more effective.

> yes please commit

> Are there copywrited elements in this such that I can publish the code? Sorry, I meant can't publish the code

> Yeah, not trying to make any money or submit anywhere.

> push it to github. My username is seanmacisaac and space_invaders is a fine repo name. Please make the project open source

> yes please add MIT license if that is okay

> Please also add a README, explaining how to run it locally. I'd also like you to write a bit about the fact that this was all written by you (great job!). If you can gather all of the prompts I've provided and include those verbatim that would be awesome.

> I think you missed a couple of prompts about using mise to manage npm. Can you try searching the ~/.claude/ directory for that?

> I would actually like you to include those, I think it is important context for the people I am planning on sharing this with. Please also note the request you made with my response.

That's it. That's the whole conversation.

## License

MIT
