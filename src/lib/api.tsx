import { v2 as cloudinary } from 'cloudinary'
export type Filter = 'All' | 'Vessels' | 'Trays' | 'Gifts' | 'Decor' | 'Lighting' | 'Textiles'

export type Product = {
  id: number
  title: string
  category: Exclude<Filter, 'All'>
  material: string
  price: string
  image: string
}

interface CloudinaryResource {
  asset_id: string
  public_id: string
  secure_url: string
  format?: string
  width: number
  height: number
}

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
})

async function getCloudinaryProducts(
  filter: Filter,
  page: number,
  perPage: number
): Promise<Product[] | string> {


  try {
    const assetFolder = process.env.CLOUDINARY_ASSET_FOLDER
    const results = await cloudinary.search
      .expression(`asset_folder:"${assetFolder}"`)
      .max_results(500)
      .sort_by('public_id', 'asc')
      .execute()

    console.log(`[Cloudinary] ${results.resources.length} assets found in ${assetFolder}`)

    const start = (page - 1) * perPage
    const resources = results.resources as CloudinaryResource[]
    const visible = filter === 'All' || filter === 'Gifts' ? resources : []

    return visible.slice(start, start + perPage).map((resource, index) => ({
      id: start + index + 1,
      title: resource.public_id.split('/').pop() || 'Village series object',
      category: 'Gifts',
      material: resource.format
        ? `${resource.format.toUpperCase()} · Village series`
        : 'Village series',
      price: 'Contact us',
      image: resource.public_id,
    }))
  } catch (error) {
    console.error(
      '[Cloudinary] asset search failed:',
      error instanceof Error ? error.message : error
    )
    return 'Failed to fetch products'
  }
}

// this function is for fetching products from Cloudinary

export async function getProducts(
  filter: Filter,
  page: number,
  perPage: number
): Promise<Product[] | string> {
  const products = await getCloudinaryProducts(filter, page, perPage)
  if (!products) return 'Failed to fetch products'

  return products
}
