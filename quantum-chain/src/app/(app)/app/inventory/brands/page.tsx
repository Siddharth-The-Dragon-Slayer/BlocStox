

import { BrandsSubheader } from "@/components/inventory/subheaders/brands-subheader"

export default async function AppInventoryBrandsPage(): Promise<JSX.Element> {
  return (
    <div>
      <BrandsSubheader />
      <div className="p-5">App Inventory Brands Page</div>
    </div>
  )
}
