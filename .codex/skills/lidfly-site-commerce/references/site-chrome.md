# Site Chrome And Templates

## Preserve An Active Site Template

An active `design_template_id` persists across page edits. Before writing, read
`lidfly_list_pages` and `lidfly_audit_site_design_template`. Check template,
starter order, local overrides, features, Commerce readiness and generated-route
conflicts. Explain warnings. Keep `inherit_site_design=true`, omit local
`theme_preset`, `theme`, header/footer blocks and custom CSS. Edit saved content in place.

Content/prop edits alone are safe. Disabling inheritance, adding local chrome or
theme, changing starter-home structure, disabling a key feature or its route are
deviations. Show impact and get explicit textual agreement even in auto-approve
mode before repeating the exact write with `confirm_template_deviation=true`.
Reaudit after structural, theme, chrome, storefront-route or homepage changes.

## Edit Inherited Chrome

For every edit read `lidfly_get_site_chrome` via `call_tool`. Use
`lidfly_update_site_chrome` via `call_write_tool` with current component type,
fresh `expected_updated_at`, `expected_publication_revision` and
`change.operation: "set"`. It shallow-merges props. Reread effective values.
Avoid page CSS, local duplicate blocks and published HTML edits.

### Header logo

Only `premium-header` and `commerce-header` with `effective.header.logoImage`
support image resizing via `props: { logoSize }`. Use compact for smaller,
regular for legacy size, large for larger, vertical or detailed logos (responsive
desktop, mobile and scrolled sizes). Verify `effective.header.logoSize`.
Text and decorative marks stay unchanged. Omit on site-header and gallery-header.

### Footer socials

For site-footer and gallery-footer read `capabilities.footer.social_appearances`,
`social_sizes` and `effective.footer.socialStyle`. Set only
`props: { socialStyle: { appearance, size } }`. Neutral gives a grey backing,
outline a transparent button with border, accent a theme fill. Sizes compact,
regular and large give 40, 44 and 48 px. Defaults for light site-footer, dark
default/editorial and gallery-footer are accent/large, neutral/regular and
outline/regular respectively. Restore via operation reset and
`footer: ["socialStyle"]`. CTA, theme, links and colorMode=original SVG colours
stay unchanged. Rows shrink evenly to 40 px targets then wrap.

Read all `effective.footer.socials` (up to 12). Keep each link unless removal
was requested. Insert/reorder and set `props: { socials }` with the entire array.
Verify labels, URLs, order, icons and style. Legacy header socials allow six,
header `topStrip.items` 16 items total. To reuse a header item copy label,
url and icon, rename network to type, preserve managed SVG path and colorMode.
In `lidfly_preview_site_changeset`, `set_site_chrome` replaces the whole
override. Include complete current `overrides.footer` with updated socials.

## Change Site Design Template

Owner or shared admin only. Shared write is insufficient. Get subdomain and
current ID via `lidfly_list_sites`, registry ID via `lidfly_list_site_design_templates`.
Call `lidfly_set_site_design_template` with subdomain, design_template_id
(empty resets) and normally `rebuild_existing_pages: true`. Reread the site list.
The saved profile and managed HTML change. Preserve index.json, blocks, homepage,
HTML-only pages, static deployments, inheritSiteDesign=false pages, local overrides
and user files on generated paths. Report warnings. Partial rebuild keeps
the profile. Reconcile with the same ID and rebuild enabled.

## Knowledge Base

`knowledge-base` creates an empty managed shell. Never seed types (including
«Материал»), sections or entries. Keep inheritance. The platform derives sidebar,
search, TOC, previous/next, JSON-LD, sitemap and section pages. Never duplicate
them in blocks. Upgrades may rebuild these artifacts only. Preserve data, fields,
drafts, media, charter, theme/chrome overrides, CSS and user blocks. Report
`inherit_site_design=false` as an exclusion.

Choose/audit here. Route activation, exact Workspace binding, ingestion,
taxonomy/charter, entries, provenance, relations, findings, lint, history and rollback
to `$lidfly-knowledge-maintainer`. Avoid `lidfly_publish_content`, `lidfly_publish_entry`
and sequential page writes. Read context, preview one declarative changeset,
atomically apply the exact digest. Administrator-enabled `auto_apply` allows a
valid preview without another confirmation. Tariff changes (`site_plan_limit_reached`)
and admin profile/citation changes need separate authority.

Optional `navigation_order` comes first, then unordered titles. Use separate
`##` and `###` paragraphs for stable TOC. Drafts remain readable by exact URL
with noindex, omitted from navigation, homepage, sitemap and search. Neither drafts
nor site-wide indexing off provide authentication.

## Shared actions

See references/managed-pages.md. Read definition and list_site_forms. Send full
action with working fallback and CAS, verify operation_id. Preserve header
ctaAction/secondaryCtaAction and footer buttonAction. Use action_controls for
content blocks. Shared forms support image/imageAlt independently of
inheritSiteDesign. Retain full current props on update.
