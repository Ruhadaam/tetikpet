import { getProductRecipes, getProducts } from "@/lib/data/queries"
import { queryRecipesTable } from "@/lib/data/table-queries"
import { PageHeader } from "@/components/shared/page-header"
import { RecipeDialog } from "./recipe-dialog"
import { RecipesClient } from "./recipes-client"

export default async function RecipesPage() {
  const [products, recipes, recipesData] = await Promise.all([
    getProducts(),
    getProductRecipes(),
    queryRecipesTable({ page: 1, pageSize: 10 }),
  ])

  return (
    <div>
      <PageHeader title="Ürün Reçeteleri">
        <RecipeDialog products={products} recipes={recipes} mode="create" />
      </PageHeader>

      <RecipesClient
        initialData={recipesData}
        products={products}
        recipes={recipes}
      />
    </div>
  )
}
