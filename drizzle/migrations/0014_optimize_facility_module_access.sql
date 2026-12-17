CREATE INDEX facility_content_created_by_idx ON public.facility_content (created_by);
CREATE INDEX library_bookmarks_content_id_idx ON public.library_bookmarks (content_id);
DROP POLICY "Admins manage facility content" ON public.facility_content;
CREATE POLICY "Admins insert facility content" ON public.facility_content FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins update facility content" ON public.facility_content FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins delete facility content" ON public.facility_content FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));