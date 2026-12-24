# Static Sites

A static site is the owner's build. LidFly adds code for bound forms, call tracking
and enabled widgets, verification tags on `/`, the `agent_discovery` block in
robots.txt, sitemap.xml when the build has none, and favicon files.
Edit HTML, `<head>` tags (title, robots, googlebot, canonical, JSON-LD), CSS, JS and
root files in the owner's local folder, then publish. Block, theme, media-library
and `lidfly_update_page_seo` tools are managed-only.

| Change | Path |
| --- | --- |
| 1–50 ordinary existing files | `lidfly_replace_static_files` |
| `editable_via=html_bundle` page | `lidfly_list_pages` → `lidfly_replace_html_page` (forms stay bound) |
| `owned_by_html_integration`, new, renamed or deleted files, many pages | partial sync |

`how_to_change` of a read file and a refusal name the same path. For Google only use
[`<meta name="googlebot" content="noindex">`](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag)
(checked 23.12.2026). Allow crawling. The page leaves the generated sitemap for all engines.

## Partial sync

`lidfly_request_static_site_sync` → its command in the build folder →
`lidfly_plan_static_site_sync` → ZIP of missing_paths via
`lidfly_request_upload_archive` (skip if empty) → `lidfly_preview_static_site_sync` →
`lidfly_deploy_static_site`. This is the owner path for integration files.

- Omit `integration_config` to retain form, phone and CTA bindings. Registered HTML
  pages and published documents are carried over.
- Upload `missing_paths`. Published HTML carries LidFly code, so one edit may list
  every page. Inspect actual changes in the preview's `changed_paths`.
- Build files absent from the folder are deleted. Check `deleted_paths`.
- Published HTML with bound forms is unsuitable as source. Ask the owner for the folder.
- For changed JS pass the current config with its new SHA-256 in `compatibleScripts`.
- Any write before deploy invalidates the preview. Replace HTML pages first.

## Full archive

For source ZIPs with .nojekyll, .env or server code, explain the risk and ask for a
public build with root index.html. In chat use a public HTTPS ZIP or upload in «Сайты».
In MCP use `lidfly_request_upload_archive` → preview → `lidfly_deploy_static_site` with
exact preview id, digest, revision and replace consent. Locked root needs the owner's
browser unlock. Inventory paths first and keep sources intact.

## Replace existing files

Use `lidfly_list_static_files` and `lidfly_read_static_file` (default 5000 UTF-16 units,
max 25000). Follow `next_cursor` and `next_call`. Keep SHA-256 and revision. On
`revision_changed` compare hashes: continue if equal, otherwise restart at offset zero.

For a small fix read just the target fragment and send
`edits:[{find:"/old/",replace:"/new/",expected_count:2}]`: exact, non-overlapping matches
in the original text, default count one, empty replacement deletes. On mismatch or
overlap inspect `details`, refine or combine edits, then preview the whole package again.
For a full replacement read all chunks and send `content`. One source per file.

Run `dry_run:true`, review counts, previews and sizes, then the same call with
`dry_run:false, confirm_replace:true`. Limits: UTF-8 input ≤1 MiB total, edited file ≤1 MiB,
output ≤5 MiB, or a private ZIP with exactly those paths. JSON ≤5 MiB. On conflict
reread and reconcile the draft.
After a lost response check `lidfly_get_write_operation_status` before retrying.
Copy the edit into the local folder before the next sync. CSS/JS may be cached 5 minutes.
