import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, BookOpen } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/categories/")({
  head: () => ({
    meta: [
      { title: "اختار السنة الدراسية | Tawakkalna Academy" },
      {
        name: "description",
        content: "تصفح السنوات الدراسية والتخصصات والفصول الدراسية على أكاديمية توكلنا واشترك في السنة التي تناسبك.",
      },
      { property: "og:title", content: "اختار السنة الدراسية | Tawakkalna Academy" },
      { property: "og:description", content: "اختر السنة الدراسية والتخصص والفصل الدراسي وابدأ رحلتك التعليمية على أكاديمية توكلنا." },
    ],
  }),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  const { data: subscribed } = useQuery({
    queryKey: ["my-category-subscriptions", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data } = await supabase.from("category_subscriptions").select("category_id");
      return (data ?? []).map((row) => row.category_id);
    },
  });

  const goToCourses = (slug: string) => navigate({ to: "/categories/$slug", params: { slug } });

  const subscribe = async (categoryId: string, slug: string) => {
    if (!user) {
      toast.error(t("mustLogin"));
      navigate({ to: "/auth", search: { mode: "login" } });
      return;
    }
    const { error } = await supabase
      .from("category_subscriptions")
      .insert({ user_id: user.id, category_id: categoryId });
    if (error && !error.message.includes("duplicate")) {
      toast.error(error.message);
      return;
    }
    await queryClient.invalidateQueries({ queryKey: ["my-category-subscriptions"] });
    toast.success(t("subscribedOk"));
    goToCourses(slug);
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="text-3xl font-extrabold">{t("chooseYear")}</h1>

        {isLoading ? (
          <p className="mt-10 text-muted-foreground">{t("loading")}</p>
        ) : (
          <div className="mt-7 grid gap-5 md:grid-cols-2">
            {data?.map((c) => {
              const slug = c.slug?.trim() ? c.slug : c.id;
              const isSubscribed = subscribed?.includes(c.id);
              const name = lang === "ar" ? c.name_ar : c.name_en;
              return (
                <article
                  key={c.id}
                  className="flex min-h-[136px] flex-col justify-between rounded-[1rem] border border-border bg-card p-4 shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-hero-gradient text-ink-foreground">
                      <BookOpen className="size-4" />
                    </span>
                    <h2 className="text-base font-extrabold leading-tight">{name}</h2>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(lang === "ar" ? c.description_ar : c.description_en)?.trim() && (
                      <span className="inline-flex w-fit rounded-lg bg-secondary px-2.5 py-1 text-xs font-bold text-primary">
                        {t("specialty")}: {lang === "ar" ? c.description_ar : c.description_en}
                      </span>
                    )}
                    {c.semester?.trim() && (
                      <span className="inline-flex w-fit rounded-lg bg-secondary px-2.5 py-1 text-xs font-bold text-primary">
                        {t("semester")}: {c.semester}
                      </span>
                    )}
                  </div>
                  <div className="mt-4 border-t border-border pt-2">
                    <button
                      onClick={() => (isSubscribed ? goToCourses(slug) : subscribe(c.id, slug))}
                      className="inline-flex items-center gap-1.5 rounded-2xl bg-hero-gradient px-4 py-2 text-[11px] font-extrabold text-ink-foreground shadow-soft"
                  >
                      {isSubscribed ? t("enterSubject") : t("subscribeNow")}
                      <ArrowLeft className="size-3 rtl:rotate-0 ltr:rotate-180" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
