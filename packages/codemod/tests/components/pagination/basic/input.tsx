import { Pagination } from "@sikt/sds-pagination";
import "@sikt/sds-pagination/dist/index.css";

export const A = ({ page, setPage, onClick }: { page: number; setPage: (i: number) => void; onClick: () => void }) => (
  <>
    <Pagination
      aria-label="Pages"
      count={10}
      currentIndex={page}
      ariaLabelPrevious="Previous page"
      onClick={(_event, index) => setPage(index)}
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
