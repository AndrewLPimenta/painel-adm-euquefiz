
import { Products}  from "../components/products";
import { Categories } from "../components/categories";
import { Subcategories } from "../components/subcategories";
export default function ProductsPage() {
  return (

      <div className="container mx-auto p-6 space-y-6">

        <section>
          <Products />
        </section>

        {/* Categorias */}
        <section>
          <Categories />
        </section>

        <section>
          <Subcategories />
        </section>

      </div>

  );
}
