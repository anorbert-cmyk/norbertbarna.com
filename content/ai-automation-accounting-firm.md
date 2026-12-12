---
title: "AI automation for accounting firms, with human approval"
description: "AI automation for a small accounting firm: which tasks the AI prepares, what the accountant approves, and who can set it up for you."
lang: en
slug: ai-automation-accounting-firm
date: 2026-12-12T18:00:00+01:00
updated: 2026-12-12T18:00:00+01:00
tags: [ai automation, accounting firm ai, invoice processing ai, human approval, ai for accountants, human in the loop]
service: /ai-integration
service_label: AI integration and automation for regulated products
cover: /assets/images/og/writing/ai-automation-accounting-firm.jpg
cover_alt: "Five folded paper columns stand like a bar chart on a pale lavender background with a small paper stamp hovering above the olive column, symbolising AI automation in an accounting firm where a person approves each result."
pair: [hu/ai-automatizalas-konyveloirodanak, de/ki-automatisierung-steuerkanzlei]
---
AI automation works well at an accounting firm when the AI only prepares: it reads the data off invoices and receipts, suggests the posting, sorts incoming mail and drafts the letter asking a client for missing documents. A colleague approves every posting, every return and every message to a client or an authority before it goes anywhere. Three kinds of people can set this up: a colleague in the firm, the vendor of your accounting software with its own add-on, or an independent specialist.

This article is for the owner of a small firm, five to twenty people, who asks: who can take the typing out of our work while a person still checks each step? It covers where to start, what stays with the accountant, what data protection asks for, and whom you can expect the work from.

## The short version

- **The AI prepares, the accountant decides.** A suggestion stays a draft until a colleague approves it.
- **Good first tasks** are reading invoices and receipts, sorting incoming mail and chasing missing documents.
- **If a step can be written down as a rule,** it needs ordinary automation, not AI.
- **Client data stays with the firm.** The provider works under a data processing agreement, and the AI sees only what the task needs.
- **There are three ways in:** a colleague, your software vendor’s add-on, or an independent specialist.

## Which process should an accounting firm start with?

One that happens every day, works from documents or free text, and has a result a colleague can check in seconds. In an accounting firm that usually means four areas.

**Reading invoices and receipts.** The AI reads the supplier, date, amounts and VAT rate from a scanned or photographed document and suggests the posting. The accountant sees the suggestion next to the image of the document and corrects or approves it. Where invoice data already arrives in a structured format, for example as an e-invoice, you do not need AI. A plain data connection is enough.

**Sorting incoming mail.** The AI works out which client and which matter a letter belongs to, what is being asked and whether there is a deadline. The responsible colleague receives it with a short summary.

**Chasing missing documents.** Before the monthly close the AI compares what has arrived with what is missing and drafts the request to the client. A colleague reads it and sends it.

**Drafting replies to client questions.** The AI drafts from the firm’s own guidance notes and earlier answers, with the source marked. It gives no professional opinion. The accountant writes that.

How to pick the first one is covered here: [AI automation: which business process to automate first](/writing/which-process-to-automate-with-ai-first).

: AI at an accounting firm: what the AI prepares and what the colleague approves
| Task | What the AI prepares | What the colleague approves |
|---|---|---|
| Incoming invoice, receipt | extracted data, suggested posting | the posting |
| Incoming mail | match to client and matter, summary | owner and next step |
| Missing documents | list of gaps, draft request | wording and sending |
| Client question | draft reply with source | the reply before it goes out |
| Deadlines | reminder of upcoming deadlines | the filing and its content |

## What does a person approve, and why?

Everything with an effect outside the firm or in the books: the posting, the return, every letter to a client or an authority. There are three reasons.

The first is responsibility. The firm answers for the accounts, not the software, so the decision stays with whoever carries that responsibility.

The second is how a language model fails. It is wrong with confidence, for example when it reads the wrong VAT rate from a blurred photo or mixes up two suppliers with similar names. The approval step catches that before the error reaches the books.

The third is learning. What colleagues rewrite shows where the system is weak. The share of rewritten suggestions is one of the most useful numbers in a pilot.

An approval is worth something only if it is more than one “accept” button. The colleague should see the source, edit the suggestion, and reject it without having to explain why. I describe the interface patterns here: [Human-in-the-loop AI for regulated products: 7 patterns](/writing/human-in-the-loop-ai).

## What do GDPR and the EU AI Act ask for?

An accounting firm works with its clients’ data, including payroll and personal data. Settle three questions before anything starts.

**Who processes the data?** If the AI provider handles personal data on the firm’s behalf, it is a processor. Under Article 28 of GDPR the controller may only use processors that give sufficient guarantees, the processing is governed by a contract, and the processor handles the data only on documented instructions (source: [Art. 28 GDPR](https://gdpr-info.eu/art-28-gdpr/)).

**What does the AI see?** Only what the task needs. Build the prototype on anonymised cases, and write down where the data is stored, for how long, and whether the provider uses it for training.

**What does the AI Act say about human oversight?** Article 14 requires that high-risk systems can be effectively overseen by people who understand the system’s capabilities and limits, are aware of automation bias, and can override or disregard its output (source: [AI Act Service Desk, Article 14](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-14)). Whether a particular system in your firm is high-risk is a legal question. The oversight abilities in that article are still a good design standard when your system falls outside it.

This is a product designer’s reading, not legal advice, and nobody can promise compliance in advance. Check your own case with a lawyer or a data protection specialist.

## Who can set up AI at an accounting firm?

According to Eurostat, 19.95% of EU enterprises with at least ten employees used an AI technology in 2025, and 17% of small enterprises did. Among those that considered AI but did not use it, the most common reason was lack of expertise (70.89%), followed by unclear legal consequences (52.52%) and data protection concerns (48.83%) (source: [Eurostat, 2025](https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Use_of_artificial_intelligence_in_enterprises)). So the question of whom to trust with it is a fair one.

**A colleague in the firm.** They know the process and the clients, and can start one narrow task with ready-made tools. The limits are time, and having to design the approval screen and the measurement themselves.

**Your accounting software vendor’s add-on.** It needs the least integration, because the data stays where it is. Ask whether the suggestion can be edited before it is posted, whether the source is visible and what happens to the data. Whatever the vendor does not cover, such as email, stays manual.

**An independent specialist.** Worth it when the task touches several systems, or when the approval flow has to fit how your firm works. I am Norbert Barna, one of these specialists. I design and set up AI features with human approval. At Instructure I led the design of the AI features of an enterprise learning platform, where human approval, AI labelling and editable output were fixed from day one ([case study](/work/instructure)). I do not claim accounting firm references. Document processing and approval workflows are typical areas where I can help. I work with firms in Hungary, Germany and the rest of the EU. The method is on the [AI integration](/ai-integration) page.

Whoever you choose, ask them the same questions: [What to prepare before hiring an AI integration partner](/writing/before-hiring-an-ai-integration-partner). What pushes the cost up or down: [AI integration cost: what it depends on](/writing/what-ai-integration-cost-depends-on).

## What exists at the end of each phase?

1. **Observation.** A description of how the chosen task runs today, a measured baseline (time per document, number of follow-up questions) and a list of what the AI may suggest and what it must not touch.
2. **Prototype.** A workspace with real, anonymised documents, where a few colleagues edit and reject suggestions. Nothing is written into the accounting software yet.
3. **Pilot.** One team uses it in live work, with a named owner. At the end there are numbers next to the baseline: time per task, share of rewritten suggestions, colleagues’ feedback.
4. **Decision.** Extend, rebuild or stop. The result and the reason are written down, whichever of the three it is.

## Sources

- [AI Act Service Desk: Article 14, human oversight](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-14), retrieved 28 November 2026
- [Art. 28 GDPR: Processor](https://gdpr-info.eu/art-28-gdpr/), retrieved 28 November 2026
- [Eurostat: Use of artificial intelligence in enterprises, 2025 data](https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Use_of_artificial_intelligence_in_enterprises), retrieved 28 November 2026

## Frequently asked questions

### Can AI do the bookkeeping on its own, without approval?

Technically yes, but I do not recommend it. The model can be wrong with confidence, and the firm is responsible for the accounts. The AI suggests, the accountant approves the posting.

### Where should an accounting firm start with AI?

With one frequent task whose result is quick to check: reading receipts, sorting incoming mail or chasing missing documents. Do not start with a step that files a return or starts a payment.

### Is client data safe if we use AI?

That depends on how the solution is built. You need a data processing agreement with the provider, narrow access, and a written answer on where the data is stored and whether it is used for training. Have a data protection specialist look at your own case.

### Who can stop a small accounting firm from retyping invoices?

A colleague with ready-made tools, your accounting software vendor’s add-on, or an independent specialist. I work as an independent specialist, and designing the approval workflow is a typical area where I can help: [contact](/contact).
