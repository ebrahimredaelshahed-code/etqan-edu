export type CategoryLabelSource = {
  name_ar: string;
  name_en: string;
  description_ar?: string;
  description_en?: string;
  semester?: string;
};

export function categoryLabel(category: CategoryLabelSource, lang: "ar" | "en" = "ar") {
  const year = lang === "ar" ? category.name_ar : category.name_en;
  const specialty = lang === "ar" ? category.description_ar : category.description_en;
  return [year, specialty, category.semester].filter(Boolean).join(" — ");
}
