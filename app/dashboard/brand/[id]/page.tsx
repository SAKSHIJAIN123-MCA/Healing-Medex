import EditBrandClientPage from "./EditBrandClientPage"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function Page({ params }: PageProps) {
  const { id } = await params
  return <EditBrandClientPage id={id} />
}
