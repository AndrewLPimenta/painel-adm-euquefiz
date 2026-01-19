
import { Products } from "../components/products";
import { Categories } from "../components/categories";

export default function ProductsPage() {
  return (

      <div className="space-y-16">
        {/* Produtos */}
        <section>
          <Products />
        </section>

        {/* Categorias */}
        <section>
          <Categories />
        </section>

      </div>

  );
}
