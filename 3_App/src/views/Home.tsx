import BookList from '../components/BookList'

type HomeProps = {
  onSelectBook: (filename: string) => void
}

export default function Home({ onSelectBook }: HomeProps) {
  return (
    <div
      className="flex h-full min-h-0 w-full flex-col bg-bg-primary"
      data-component="Home"
    >
      <BookList onSelectBook={onSelectBook} />
    </div>
  )
}