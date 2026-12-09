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
      { title: "اختار مسارك | Biznsawy Academy" },
      {
        name: "description",
        content: "تصفح المواد الدراسية ومعلميها على اكاديمية بيزنساوي واشترك في المادة التي تناسبك.",
      },
      { property: "og:title", content: "اختار مسارك | Biznsawy Academy" },
      { property: "og:description", content: "اختر مسارك وابدأ رحلتك التعليمية على اكاديمية بيزنساوي." },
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
      <div className="mx-auto max-w-6xl px-4 py-16">
        <h1 className="text-4xl font-extrabold">{t("browseCategories")}</h1>

        {isLoading ? (
          <p className="mt-10 text-muted-foreground">{t("loading")}</p>
        ) : (
          <div className="mt-10 grid gap-7 md:grid-cols-2">
            {data?.map((c) => {
              const slug = c.slug?.trim() ? c.slug : c.id;
              const isSubscribed = subscribed?.includes(c.id);
              const name = lang === "ar" ? c.name_ar : c.name_en;
              return (
                <article
                  key={c.id}
                  className="flex min-h-[160px] flex-col justify-between rounded-[1.25rem] border border-border bg-card p-5 shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-hero-gradient text-ink-foreground">
                      <BookOpen className="size-4.5" />
                    </span>
                    <h2 className="text-lg font-extrabold leading-tight">{name}</h2>
                  </div>
                  <span className="mt-3 inline-flex w-fit rounded-xl bg-secondary px-3 py-1.5 text-xs font-bold text-primary">
                    {t("semester")}{c.semester ? `: ${c.semester}` : ""}
                  </span>
                  <div className="mt-6 border-t border-border pt-3">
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
