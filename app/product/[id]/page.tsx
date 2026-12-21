import type { Metadata } from "next";
import { getProductById, getProducts } from "@/app/functions/getProducts";
import { JsonLd } from "@/components/JsonLd";
import { groupOf, salePrice } from "@/lib/presentation";
import { pageMeta, SITE } from "@/lib/site";
import { Product as ProductType } from "@/app/interfaces/product";
import ProductDetails from "@/components/ProductDetails";
import RelatedProducts from "@/components/RelatedProducts";


const describe = (product: ProductType) => {
    const text = `${product.title}${product.brand ? ` by ${product.brand}` : ""}. ${product.description ?? ""}`.replace(/\s+/g, " ").trim();
    return text.length > 158 ? `${text.slice(0, 155).replace(/\s+\S*$/, "")}…` : text;
};

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    const product: ProductType | undefined = await getProductById(id).catch(() => undefined);
    if (!product?.title) return { title: "Product not found", robots: { index: false, follow: true } };
    const image = product.images?.[0] ?? product.thumbnail;
    return pageMeta({
        title: product.brand ? `${product.title} by ${product.brand}` : product.title,
        description: describe(product),
        path: `/product/${product.id}`,
        image: image ? { url: image, alt: product.title } : undefined,
    });
}

/** Product, offer and rating data so search results can show price, stock and stars. */
const productJsonLd = (product: ProductType) => {
    const group = groupOf(product.category);
    return [
        {
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.title,
            description: product.description,
            image: product.images?.length ? product.images : [product.thumbnail],
            sku: product.sku ?? String(product.id),
            category: product.category,
            ...(product.brand && { brand: { "@type": "Brand", name: product.brand } }),
            offers: {
                "@type": "Offer",
                url: `${SITE.url}/product/${product.id}`,
                priceCurrency: "USD",
                price: salePrice(product).toFixed(2),
                availability:
                    product.availabilityStatus === "Out of Stock" || product.stock === 0
                        ? "https://schema.org/OutOfStock"
                        : product.availabilityStatus === "Low Stock"
                          ? "https://schema.org/LimitedAvailability"
                          : "https://schema.org/InStock",
                itemCondition: "https://schema.org/NewCondition",
            },
            ...(product.reviews?.length && {
                aggregateRating: {
                    "@type": "AggregateRating",
                    ratingValue: product.rating,
                    bestRating: 5,
                    reviewCount: product.reviews.length,
                },
                review: product.reviews.slice(0, 3).map((r) => ({
                    "@type": "Review",
                    reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
                    author: { "@type": "Person", name: r.reviewerName },
                    reviewBody: r.comment,
                    ...(r.date && { datePublished: r.date.slice(0, 10) }),
                })),
            }),
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
                { "@type": "ListItem", position: 1, name: "Shop", item: `${SITE.url}/all-products` },
                ...(group ? [{ "@type": "ListItem", position: 2, name: group[0].toUpperCase() + group.slice(1), item: `${SITE.url}/all-products/${group}` }] : []),
                { "@type": "ListItem", position: group ? 3 : 2, name: product.title, item: `${SITE.url}/product/${product.id}` },
            ],
        },
    ];
};

const Product = async ({ params }: { params: Promise<{ id: string }>; }) => {
    const { id } = await params;
    console.log(id)
    const product = await getProductById(id)
    console.log('product', product)

    // Related products: same subcategory, from the same cached catalogue the listing pages use.
    const groups = await getProducts();
    const related: ProductType[] = Object.values(groups)
        .flat()
        .filter((p) => p.category === product.category && p.id !== product.id)
        .slice(0, 4);

    return (
        <div>
            {product?.title && <JsonLd data={productJsonLd(product)} />}
            <ProductDetails product={product} />
            {related.length > 0 && <RelatedProducts products={related} category={product.category} />}
        </div>
    );
};

export default Product;
