import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FolderPlus, GraduationCap, Pencil, Trash2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { categoryLabel } from "@/lib/catalog";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type CategoryRecord = Database["public"]["Tables"]["categories"]["Row"];
type CourseRecord = Database["public"]["Tables"]["courses"]["Row"];

export function AdminCatalog({
  lang,
  categoryIds,
  isSuperAdmin,
}: {
  lang: "ar" | "en";
  categoryIds: string[];
  isSuperAdmin: boolean;
}) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryRecord | null>(null);
  const [editingCourse, setEditingCourse] = useState<CourseRecord | null>(null);

  const [academicYear, setAcademicYear] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [semester, setSemester] = useState("");
  const [subscriptionPhone, setSubscriptionPhone] = useState("");

  const [categoryId, setCategoryId] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [subjectDetails, setSubjectDetails] = useState("");
  const [subjectPrice, setSubjectPrice] = useState("");

  const { data: categories } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () =>
      (await supabase.from("categories").select("*").order("sort_order")).data ?? [],
  });

  const { data: courses } = useQuery({
    queryKey: ["admin-catalog-courses", categoryId],
    enabled: Boolean(categoryId),
    queryFn: async () =>
      (await supabase.from("courses").select("*").eq("category_id", categoryId).order("title_ar"))
        .data ?? [],
  });

  const visibleCategories = (categories ?? []).filter(
    (category) => isSuperAdmin || categoryIds.includes(category.id),
  );

  const run = async (fn: () => Promise<void>, keys: string[][]): Promise<boolean> => {
    setBusy(true);
    try {
      await fn();
      for (const key of keys) await queryClient.invalidateQueries({ queryKey: key });
      return true;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const addYear = () => {
    if (!academicYear.trim()) {
      toast.error(t("requiredFields"));
      return;
    }
    return run(
      async () => {
        const cleanSlug = `year-${Date.now().toString(36)}`;
        const { error } = await supabase.from("categories").insert({
          slug: cleanSlug,
          name_ar: academicYear.trim(),
          name_en: academicYear.trim(),
          description_ar: specialty.trim(),
          description_en: specialty.trim(),
          semester: semester.trim(),
          subscription_phone: subscriptionPhone.trim(),
        });
        if (error) throw error;
        toast.success(t("savedOk"));
        setAcademicYear("");
        setSpecialty("");
        setSemester("");
        setSubscriptionPhone("");
      },
      [["admin-categories"], ["admin-courses"], ["categories"]],
    );
  };

  const deleteCategory = (id: string) =>
    run(
      async () => {
        const { error } = await supabase.from("categories").delete().eq("id", id);
        if (error) throw error;
        toast.success(t("deletedOk"));
      },
      [["admin-categories"], ["admin-courses"], ["categories"]],
    );

  const addSubject = () => {
    if (!categoryId) {
      toast.error(t("selectCategoryFirst"));
      return;
    }
    if (!subjectName.trim()) {
      toast.error(t("requiredFields"));
      return;
    }
    return run(
      async () => {
        const { error } = await supabase.from("courses").insert({
          category_id: categoryId,
          title_ar: subjectName.trim(),
          title_en: subjectName.trim(),
          description_ar: subjectDetails.trim(),
          description_en: subjectDetails.trim(),
          price: Math.max(0, Number(subjectPrice) || 0),
        });
        if (error) throw error;
        toast.success(t("savedOk"));
        setSubjectName("");
        setSubjectDetails("");
        setSubjectPrice("");
      },
      [["admin-catalog-courses", categoryId], ["admin-courses"], ["category-courses"]],
    );
  };

  const deleteCourse = (id: string) =>
    run(
      async () => {
        const { error } = await supabase.from("courses").delete().eq("id", id);
        if (error) throw error;
        toast.success(t("deletedOk"));
      },
      [["admin-catalog-courses", categoryId], ["admin-courses"], ["category-courses"]],
    );

  const field = "rounded-2xl border border-border bg-background px-4 py-3 text-sm";
  const labelClass = "grid gap-1.5 text-sm font-bold";

  const saveCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingCategory) return;
    if (!editingCategory.name_ar.trim()) {
      toast.error(t("requiredFields"));
      return;
    }

    const saved = await run(
      async () => {
        const { error } = await supabase
          .from("categories")
          .update({
            name_ar: editingCategory.name_ar.trim(),
            name_en: editingCategory.name_ar.trim(),
            description_ar: editingCategory.description_ar.trim(),
            description_en: editingCategory.description_ar.trim(),
            semester: editingCategory.semester,
            subscription_phone: editingCategory.subscription_phone,
          })
          .eq("id", editingCategory.id);
        if (error) throw error;
        toast.success(t("savedOk"));
      },
      [["admin-categories"], ["admin-courses"], ["categories"]],
    );
    if (saved) setEditingCategory(null);
  };

  const saveCourse = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingCourse) return;
    if (!editingCourse.title_ar.trim()) {
      toast.error(t("requiredFields"));
      return;
    }

    const saved = await run(
      async () => {
        const { error } = await supabase
          .from("courses")
          .update({
            category_id: editingCourse.category_id,
            title_ar: editingCourse.title_ar.trim(),
            title_en: editingCourse.title_ar.trim(),
            description_ar: editingCourse.description_ar.trim(),
            description_en: editingCourse.description_ar.trim(),
            price: Math.max(0, Number(editingCourse.price) || 0),
          })
          .eq("id", editingCourse.id);
        if (error) throw error;
        toast.success(t("savedOk"));
      },
      [["admin-catalog-courses"], ["admin-courses"], ["category-courses"]],
    );
    if (saved) setEditingCourse(null);
  };

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-border bg-card p-7 shadow-soft">
        <h2 className="flex items-center gap-2 text-lg font-extrabold">
          <FolderPlus className="size-5 text-primary" /> {t("addCategory")}
        </h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <input
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            placeholder={t("academicYear")}
            className={field}
          />
          <input
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            placeholder={t("specialty")}
            className={field}
          />
          <input
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            placeholder={t("semester")}
            className={field}
          />
          <input
            value={subscriptionPhone}
            dir="ltr"
            onChange={(e) => setSubscriptionPhone(e.target.value)}
            placeholder={t("subscriptionPhone")}
            className={field}
          />

          <button
            disabled={busy}
            onClick={addYear}
            className="rounded-2xl bg-primary px-7 py-3 text-sm font-extrabold text-primary-foreground disabled:opacity-60 sm:col-span-2"
          >
            {busy ? t("loading") : t("addCategory")}
          </button>
        </div>

        <div className="mt-6 space-y-2">
          {visibleCategories.length === 0 && (
            <p className="text-sm text-muted-foreground">{t("noItems")}</p>
          )}
          {visibleCategories.map((c) => (
            <div
              key={c.id}
              className="flex items-center gap-3 rounded-2xl border border-border bg-background p-4"
            >
              <button
                type="button"
                disabled={busy}
                onClick={() => setEditingCategory(c)}
                aria-label={`${t("editCategory")}: ${c.name_ar}`}
                className="flex min-w-0 flex-1 items-center gap-2 text-start text-sm font-bold hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Pencil className="size-4 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{c.name_ar}</span>
                  <span className="block truncate text-xs font-semibold text-muted-foreground">
                    {[c.description_ar, c.semester].filter(Boolean).join(" — ") || "—"}
                  </span>
                </span>
              </button>
              <button
                disabled={busy}
                onClick={() => deleteCategory(c.id)}
                aria-label={t("deleteLabel")}
                className="rounded-full bg-destructive/10 p-2 text-destructive disabled:opacity-60"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-border bg-card p-7 shadow-soft">
        <h2 className="flex items-center gap-2 text-lg font-extrabold">
          <GraduationCap className="size-5 text-primary" /> {t("addCourse")}
        </h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={`${field} sm:col-span-2`}
          >
            <option value="">{t("selectCategory")}</option>
            {visibleCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {categoryLabel(c, lang)}
              </option>
            ))}
          </select>
          <input
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
            placeholder={t("courseTitleAr")}
            className={`${field} sm:col-span-2`}
          />
          <textarea
            value={subjectDetails}
            onChange={(e) => setSubjectDetails(e.target.value)}
            placeholder={t("courseDescriptionAr")}
            rows={3}
            className={`${field} sm:col-span-2`}
          />
          <input
            type="number"
            min={0}
            step="any"
            value={subjectPrice}
            onChange={(e) => setSubjectPrice(e.target.value)}
            placeholder={`${t("price")} (${t("currency")})`}
            className={`${field} sm:col-span-2`}
          />
          <button
            disabled={busy}
            onClick={addSubject}
            className="rounded-2xl bg-primary px-7 py-3 text-sm font-extrabold text-primary-foreground disabled:opacity-60 sm:col-span-2"
          >
            {busy ? t("loading") : t("addCourse")}
          </button>
        </div>

        {categoryId && (
          <div className="mt-6 space-y-2">
            {(courses ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground">{t("noItems")}</p>
            )}
            {(courses ?? []).map((c) => (
              <div
                key={c.id}
                className="flex items-center gap-3 rounded-2xl border border-border bg-background p-4"
              >
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setEditingCourse(c)}
                  aria-label={`${t("editCourse")}: ${c.title_ar}`}
                  className="flex min-w-0 flex-1 items-center gap-2 text-start text-sm font-bold hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Pencil className="size-4 shrink-0" />
                  <span className="truncate">{c.title_ar}</span>
                </button>
                <button
                  disabled={busy}
                  onClick={() => deleteCourse(c.id)}
                  aria-label={t("deleteLabel")}
                  className="rounded-full bg-destructive/10 p-2 text-destructive disabled:opacity-60"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <Dialog
        open={Boolean(editingCategory)}
        onOpenChange={(open) => {
          if (!open && !busy) setEditingCategory(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("editCategory")}</DialogTitle>
          </DialogHeader>
          {editingCategory && (
            <form onSubmit={saveCategory} className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className={labelClass}>
                  <span>{t("academicYear")}</span>
                  <input
                    required
                    value={editingCategory.name_ar}
                    onChange={(e) =>
                      setEditingCategory({ ...editingCategory, name_ar: e.target.value })
                    }
                    className={field}
                  />
                </label>
                <label className={labelClass}>
                  <span>{t("specialty")}</span>
                  <input
                    value={editingCategory.description_ar}
                    onChange={(e) =>
                      setEditingCategory({ ...editingCategory, description_ar: e.target.value })
                    }
                    className={field}
                  />
                </label>
                <label className={labelClass}>
                  <span>{t("semester")}</span>
                  <input
                    value={editingCategory.semester}
                    onChange={(e) =>
                      setEditingCategory({ ...editingCategory, semester: e.target.value })
                    }
                    className={field}
                  />
                </label>
                <label className={labelClass}>
                  <span>{t("subscriptionPhone")}</span>
                  <input
                    dir="ltr"
                    value={editingCategory.subscription_phone}
                    onChange={(e) =>
                      setEditingCategory({ ...editingCategory, subscription_phone: e.target.value })
                    }
                    className={field}
                  />
                </label>
              </div>
              <DialogFooter>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setEditingCategory(null)}
                  className="rounded-2xl border border-border px-5 py-3 text-sm font-bold disabled:opacity-60"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-2xl bg-primary px-5 py-3 text-sm font-extrabold text-primary-foreground disabled:opacity-60"
                >
                  {busy ? t("uploading") : t("saveChanges")}
                </button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(editingCourse)}
        onOpenChange={(open) => {
          if (!open && !busy) setEditingCourse(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("editCourse")}</DialogTitle>
          </DialogHeader>
          {editingCourse && (
            <form onSubmit={saveCourse} className="space-y-5">
              <div className="grid gap-3">
                <label className={labelClass}>
                  <span>{t("category")}</span>
                  <select
                    required
                    value={editingCourse.category_id}
                    onChange={(e) =>
                      setEditingCourse({ ...editingCourse, category_id: e.target.value })
                    }
                    className={field}
                  >
                    {visibleCategories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {categoryLabel(category, lang)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  <span>{t("courseTitleAr")}</span>
                  <input
                    required
                    value={editingCourse.title_ar}
                    onChange={(e) =>
                      setEditingCourse({ ...editingCourse, title_ar: e.target.value })
                    }
                    className={field}
                  />
                </label>
                <label className={labelClass}>
                  <span>{t("courseDescriptionAr")}</span>
                  <textarea
                    value={editingCourse.description_ar}
                    onChange={(e) =>
                      setEditingCourse({ ...editingCourse, description_ar: e.target.value })
                    }
                    className={field}
                    rows={4}
                  />
                </label>
                <label className={labelClass}>
                  <span>{`${t("price")} (${t("currency")})`}</span>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={editingCourse.price}
                    onChange={(e) =>
                      setEditingCourse({ ...editingCourse, price: Number(e.target.value) })
                    }
                    className={field}
                  />
                </label>
              </div>
              <DialogFooter>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setEditingCourse(null)}
                  className="rounded-2xl border border-border px-5 py-3 text-sm font-bold disabled:opacity-60"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-2xl bg-primary px-5 py-3 text-sm font-extrabold text-primary-foreground disabled:opacity-60"
                >
                  {busy ? t("uploading") : t("saveChanges")}
                </button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
