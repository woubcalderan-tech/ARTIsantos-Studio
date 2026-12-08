# Hostinger deployment

Use two separate Custom PHP/HTML website instances on a supported Hostinger web or cloud plan. Select the domain on each instance. Each application requires its own document root. Use the same GitHub repository for both. [Hostinger website setup](https://www.hostinger.com/support/1583214-how-to-add-a-website-in-hostinger/)

| Setting | Storefront | Admin Central |
| --- | --- | --- |
| Domain | `artisantosstudio.com` | `admin.artisantosstudio.com` |
| Website type | Custom PHP/HTML | Custom PHP/HTML |
| GitHub repository | `woubcalderan-tech/ARTIsantos-Studio` | `woubcalderan-tech/ARTIsantos-Studio` |
| Git branch | `deploy-storefront` | `deploy-admin` |
| Root directory | `public_html` of this website | `public_html` of this website |
| Auto-deployment | Off | Off |

## Approved first release

Both deployment branches are created by the separately approved production release workflow. The deployed Pages preview has its own manual workflow.

1. Record a Hostinger backup or snapshot for each existing website, if any. Obtain approval for publishing the source and generating each target branch before proceeding.
2. In GitHub, configure environments `deploy-storefront` and `deploy-admin` for the `main` workflow ref. If reviewers are desired and available on the repository plan, configure them there. Run **Prepare Hostinger release** from `main` once per approved application. Verify that the selected generated branch contains a root-level `index.html`, `.htaccess` and `assets/`. [GitHub deployment environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)
3. In hPanel, open **Websites → Manage site → Advanced → Git**, connect GitHub through OAuth, authorize the existing repository and select the corresponding branch and document root from the table. The first **Deploy** publishes immediately. Confirm the approval before clicking it. In Git management, set **Auto-deployment** to **Off** after connection. Use the manual deploy control for subsequent approved releases. If the plan cannot keep auto-deployment off, use a manually uploaded artifact with its dotfiles instead of connecting Git. [Hostinger Git deployment](https://www.hostinger.com/support/1583302-how-to-deploy-a-git-repository-in-hostinger/)
4. At the authoritative DNS provider, use the addresses shown by Hostinger for the respective instances. For IPv4 A records, the labels are `@` and `admin`; use each website’s assigned address. Reconcile conflicting records during the approved cutover and preserve mail and verification records. Install a valid SSL certificate for each host and verify **Force HTTPS** in hPanel. [Hostinger website IP](https://www.hostinger.com/support/4407303-where-to-find-the-a-record-of-your-hosting-plan-at-hostinger/) · [DNS records](https://www.hostinger.com/support/4468886-how-to-manage-a-records-at-hostinger/) · [Force HTTPS](https://www.hostinger.com/support/1583201-how-to-enable-or-disable-https-for-your-website-at-hostinger/)
5. In a clean browser verify root navigation, refresh of `/collections/coastal-essence`, refresh of Admin `/website-studio/homepage` and `/login`, image and font delivery, missing assets returning 404, HTTPS and the Admin indexing headers. Until real backend authorization exists, the Admin production screen is expected to deny access.

The generated `.htaccess` applies an SPA fallback to extensionless page requests while keeping missing asset URLs as HTTP 404. It revalidates HTML and makes fingerprinted JS, CSS and WOFF2 immutable. Admin sends a noindex directive in HTML and the X-Robots-Tag, and permits compliant crawlers to read it. Verify the actual server honors these rules before public launch. Neither static frontend needs a Node runtime on Hostinger. [Hostinger .htaccess support](https://www.hostinger.com/support/1583307-how-to-create-an-htaccess-file-at-hostinger/) · [Apache per-directory rewrites](https://httpd.apache.org/docs/current/en/rewrite/htaccess.html)

## Rollback

Record the artifact commit and the Hostinger deployment ID for each website. To recover one website, manually restore its last verified backup or upload its last known-good artifact to that website only. For a branch-based rollback, publish the verified older artifact as a new commit whose parent is the current deployment tip, then manually redeploy that branch. Leave the other website’s deployment intact. Recheck direct links, assets, cache headers, and Admin access after rollback.
