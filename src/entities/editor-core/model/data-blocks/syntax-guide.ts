/**
 * Data block syntax, written to be pasted alone into a model prompt.
 * Every fenced example is parsed by a unit test, so the guide cannot drift from the parsers.
 */
export const DATA_BLOCK_SYNTAX_GUIDE = `# Data blocks

A data block is a fenced code block that chaeditor draws as a diagram. Pick one by the question the reader has. If plain text or a table answers it, do not use a block.

| Reader's question | Block |
| --- | --- |
| Who sends what to whom? | \`sequence\` |
| What happens in which order, and why at each stage? | \`steps\` |
| What are the stage names, in order? | \`flow\` |
| How do two or three step-by-step paths differ? | \`compare\` |

## Rules for every block

- Write one item per line. Labels can be in any language. Do not use Markdown or HTML inside a block.
- \`title: text\` is optional and goes before the first content line, like every other \`key: value\` header.
- \`color: name\` is optional and sets the color of the block: red, orange, yellow, green, blue, purple, or gray. Without it, the block uses the theme color. Use one color for one meaning across a document.
- Start one line with \`! \` to highlight it. Only one line per block, and not in \`flow\`.
- Blank lines are ignored. A line starting with \`%%\` is a comment.
- A text can be up to 120 characters. A block can have up to 40 content lines.
- If one line is wrong, the whole block is shown as source text with an error.

## sequence

\`\`\`sequence
title: The order server checks stock and reserves payment
actors: Customer, Order server, Payment provider
Customer -> Order server: Place order with saved card
Order server: Re-check stock and price
Order server -> Payment provider: Reserve amount
Payment provider --> Order server: Reservation id
! Order server: Save order only if reservation succeeded
Order server --> Customer: Order confirmed or card error
\`\`\`

- \`A -> B: label\` is a request. \`A --> B: label\` is a response. No other arrow works.
- \`A: text\` is a note on A. Use it for what A does alone. \`A -> A\` is an error.
- \`actors:\` sets the column order, 2 to 5 names separated by commas. Every name must be used at least once, spelled the same way.
- Actor names cannot contain \`:\`, \`->\`, or a comma. Labels can contain anything.

## steps

\`\`\`steps
title: The policy doc drives every decision
1. Policy doc | Keep rules and policies in one place
2. System | Rules, agents, and bots read the doc and decide
3. Results | Collect repeated decisions and user feedback
! 4. Update | People review only new cases and edit the doc
loop: An edited rule applies from the next decision on
\`\`\`

- Each line is \`N. Title | description\`. The description is optional. Number from 1 without gaps, 2 to 6 steps.
- \`loop: text\` is optional. It means the last step leads back to the first.

## flow

\`\`\`flow
Browse -> Move in -> Live -> Move out -> Browse again
\`\`\`

- One line, 2 to 7 stages joined by \` -> \`. Use \`steps\` when a stage needs a description.

## compare

\`\`\`compare
title: Who holds the money, and who pays out
## Individual seller
1. Wallet payment | Held in escrow
2. Purchase confirmed | 48 hours after delivery
3. Payout | To the seller's bank account
## Business seller
1. Card payment | Held by the payment provider
2. Purchase confirmed | 48 hours after delivery
3. Payout | Provider pays the business account
\`\`\`

- \`## Name\` starts a column. Write 2 or 3 columns with 1 to 6 items each. Items follow the \`steps\` format and restart from 1 in each column.
- Items are drawn as numbered steps, so use it only when their order matters. To compare properties such as price or limits, write a Markdown table.
`;
