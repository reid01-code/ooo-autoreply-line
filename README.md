# ooo-autoreply-line

A tiny deterministic program that validates and emits one out-of-office auto-reply about answering email only in dreams, approving budgets and fixing printers by nodding. It checks length, form, and topic words, writes the line to `entry.txt`, and verifies the file round-trips byte for byte.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
