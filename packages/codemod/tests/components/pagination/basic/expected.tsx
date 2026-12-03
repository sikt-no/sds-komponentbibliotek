import { Pagination } from "@sikt/sd3-design-system";

export const A = ({ page, setPage, onClick }: { page: number; setPage: (i: number) => void; onClick: () => void }) => (
  <>
    <Pagination
      aria-label="Pages"
      count={10}
      currentIndex={page}
      onPageChange={(index) => setPage(index)}
    />
    <Pagination
      aria-label="Pages"
      count={10}
      currentIndex={page}
      onClick={(event, index) => {
        event.preventDefault();
        setPage(index);
      }}
    />
    <Pagination aria-label="Pages" count={3} currentIndex={0} onClick={onClick} />
  </>
);
