<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep editable BDE content in typed collections outside the route component so future persistent services can replace sample data without redesigning the page.
- Model the BDE interface on Foro Agora's compact academic workspace rather than a promotional landing page, so information stays immediately useful.
- Render supplied logo variants through a shared BdeLogo component backed by asset pointers so branding stays consistent across pages.
- Account approval lives in profiles.status and admin rights in a separate user_roles table checked via has_role(); voting/posting is gated by RLS (is_approved), so the UI checks are only cosmetic. SQL to apply on the external project is kept in docs/supabase-auth-setup.sql because the project database is not managed here.
