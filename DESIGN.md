---
name: Tawakkalna Academy
description: Bilingual learning platform for organized educational content.
colors:
  background: "oklch(0.989 0.009 84.6)"
  foreground: "oklch(0.27 0.062 38.5)"
  primary: "oklch(0.499 0.197 27.2)"
  primary-foreground: "oklch(0.981 0.02 84.6)"
  secondary: "oklch(0.956 0.032 82.8)"
  muted: "oklch(0.955 0.022 80.7)"
  muted-foreground: "oklch(0.552 0.053 55)"
  accent: "oklch(0.775 0.158 75.5)"
  border: "oklch(0.902 0.04 77.2)"
  ink: "oklch(0.251 0.062 38.3)"
typography:
  body:
    fontFamily: '"Cairo", "Manrope", ui-sans-serif, system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  title:
    fontFamily: '"Cairo", "Manrope", ui-sans-serif, system-ui, sans-serif'
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.25
  label:
    fontFamily: '"Cairo", "Manrope", ui-sans-serif, system-ui, sans-serif'
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.4
rounded:
  sm: "0.5rem"
  md: "0.9rem"
  lg: "1.4rem"
  xl: "1.9rem"
spacing:
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1rem"
  xl: "1.75rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.lg}"
    padding: "0.75rem 1.75rem"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "0.75rem 1rem"
---

## Overview

Tawakkalna Academy uses a warm, light product interface for focused learning and administration. The admin surface favors direct forms and clear record lists. Arabic and English are supported, with direction following the selected language.

## Colors

The light theme uses a deep crimson primary over a warm near-white canvas, drawn from the academy logo. Dark brown ink anchors headings and navigation, while soft cream tones group secondary information. Golden amber is reserved for emphasis and gradients. The CSS source of truth is `src/styles.css`; values in this file preserve its OKLCH tokens.

## Typography

Cairo is the primary typeface, with Manrope and system sans-serif fallbacks. Use the same family across the interface. Product titles are bold and compact; body copy and form labels remain legible at fixed app-oriented sizes.

## Elevation

Surfaces rely on subtle tinted borders and soft shadows rather than strong depth. The existing `shadow-soft` and `shadow-lift` utilities are reserved for distinct surfaces. Avoid stacking cards inside cards.

## Components

Buttons and fields use generous rounded corners. Inputs sit on the page background with a clear border and visible focus treatment. Dialogs use the existing Radix-based component, with contained scrolling for long forms. List rows remain compact and provide visible controls with accessible labels.

## Do's and Don'ts

- Do preserve the crimson, gold, and dark-brown palette, Cairo typography, and existing light administrative canvas.
- Do support both Arabic RTL and English LTR content.
- Do use explicit labels, keyboard-operable controls, and clear saving and error feedback.
- Don't introduce new colors, dense decoration, or different modal behavior without a product need.
- Don't rely on placeholders or icon-only controls without accessible names.
