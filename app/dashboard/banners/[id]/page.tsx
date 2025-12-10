import EditBannerClientPage from "./EditBannerClientPage"

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return (
    <div>
      <EditBannerClientPage id={id} />
    </div>
  )
}
