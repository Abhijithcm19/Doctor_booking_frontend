import { useState } from "react";
import { BsSearch } from "react-icons/bs";

const PAGE_SIZE = 10;

/*
 * Shared table of the admin pages.
 *   columns: [{ label, render(row), action? }], the first one names the row
 *   filters: [{ label, match(row) }], optional
 *   searchText: row => text that the search box looks in
 * On phones every row becomes a block with its labels beside the values.
 */
const AdminTable = ({
  title,
  noun,
  columns,
  rows,
  status,
  filters = [],
  searchText,
}) => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState(0);
  const [page, setPage] = useState(1);

  const query = search.trim().toLowerCase();
  const visible = rows.filter(
    (row) =>
      (!filters[filter] || filters[filter].match(row)) &&
      searchText(row).toLowerCase().includes(query)
  );

  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const first = (current - 1) * PAGE_SIZE;
  const shown = visible.slice(first, first + PAGE_SIZE);

  let message = "";
  if (status === "loading") message = "Loading...";
  else if (status === "error")
    message = `Could not load the ${noun}. Please refresh the page.`;
  else if (rows.length === 0) message = `No ${noun} yet`;
  else if (visible.length === 0) message = `No ${noun} match your search`;

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h1 className="text-[26px] leading-9 font-bold text-headingColor">
          {title}
        </h1>
        <label className="flex w-full items-center gap-3 border-b border-solid border-[#0066ff61] focus-within:border-primaryColor md:w-72">
          <BsSearch className="shrink-0 text-primaryColor" />
          <input
            type="search"
            aria-label={`Search ${noun}`}
            placeholder={`Search ${noun}`}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full bg-transparent py-2.5 text-[16px] text-headingColor placeholder:text-textColor focus:outline-none"
          />
        </label>
      </div>

      {filters.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-x-6">
          {filters.map(({ label, match }, index) => (
            <button
              key={label}
              type="button"
              aria-pressed={filter === index}
              onClick={() => {
                setFilter(index);
                setPage(1);
              }}
              className={`border-b-2 py-2.5 text-[15px] font-semibold ${
                filter === index
                  ? "border-primaryColor text-primaryColor"
                  : "border-transparent text-textColor hover:text-headingColor"
              }`}
            >
              {label}{" "}
              <span className="font-medium">{rows.filter(match).length}</span>
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 overflow-x-auto">
        <table className="block w-full text-left text-[15px] leading-6 text-textColor md:table">
          <thead className="hidden md:table-header-group">
            <tr className="bg-primaryColor text-white">
              {columns.map(({ label, action }) => (
                <th
                  key={label}
                  scope="col"
                  className={`whitespace-nowrap px-4 py-3 font-semibold ${
                    action ? "text-right" : ""
                  }`}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="block border-t border-[#d5e0ef] md:table-row-group md:border-0">
            {message ? (
              <tr className="block md:table-row">
                <td
                  colSpan={columns.length}
                  className="block border-b border-[#d5e0ef] px-4 py-12 text-center md:table-cell"
                >
                  {message}
                </td>
              </tr>
            ) : (
              shown.map((row) => (
                <tr
                  key={row._id}
                  className="block border-b border-[#d5e0ef] py-4 hover:bg-[#f2f7ff] md:table-row"
                >
                  {columns.map(({ label, render, action }, index) => (
                    <td
                      key={label}
                      className={`md:table-cell md:px-4 md:py-3 md:align-middle ${
                        index === 0
                          ? "block pb-2"
                          : action
                          ? "block pt-3 md:text-right"
                          : "grid grid-cols-[110px_minmax(0,1fr)] gap-2 py-1"
                      }`}
                    >
                      {index > 0 && !action && (
                        <span className="font-semibold text-headingColor md:hidden">
                          {label}
                        </span>
                      )}
                      <div className="min-w-0">{render(row)}</div>
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!message && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[15px] text-textColor">
          <p>
            {first + 1} to {first + shown.length} of {visible.length}
          </p>
          {pages > 1 && (
            <div className="flex gap-2">
              <TableButton
                disabled={current === 1}
                onClick={() => setPage(current - 1)}
              >
                Previous
              </TableButton>
              <TableButton
                disabled={current === pages}
                onClick={() => setPage(current + 1)}
              >
                Next
              </TableButton>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const BUTTON_TONES = {
  plain: "border-primaryColor text-primaryColor hover:bg-primaryColor",
  danger: "border-red-600 text-red-600 hover:bg-red-600",
};

export const TableButton = ({ tone = "plain", ...props }) => (
  <button
    type="button"
    className={`min-h-[40px] whitespace-nowrap rounded border border-solid px-4 text-[15px] font-semibold hover:text-white disabled:pointer-events-none disabled:opacity-40 ${BUTTON_TONES[tone]}`}
    {...props}
  />
);

const STATUS_COLORS = {
  good: "bg-irisBlueColor",
  waiting: "bg-yellowColor",
  bad: "bg-red-600",
};

export const Status = ({ type, children }) => (
  <span className="inline-flex items-center gap-2 whitespace-nowrap font-medium text-headingColor">
    <span className={`h-2.5 w-2.5 shrink-0 ${STATUS_COLORS[type]}`} />
    {children}
  </span>
);

export const Missing = ({ children = "Not added" }) => (
  <span className="text-[#6b7280]">{children}</span>
);

export const Person = ({ name, email, photo }) => {
  const [failedPhoto, setFailedPhoto] = useState(null);

  return (
    <div className="flex items-center gap-3">
      {photo && photo !== failedPhoto ? (
        <img
          src={photo}
          alt=""
          onError={() => setFailedPhoto(photo)}
          className="h-11 w-11 shrink-0 rounded object-cover md:hidden lg:block"
        />
      ) : (
        <span className="flex h-11 w-11 shrink-0 md:hidden lg:flex items-center justify-center rounded bg-[#CCF0F3] text-[17px] font-bold text-headingColor">
          {name
            ?.replace(/^dr\.?\s+/i, "")
            .charAt(0)
            .toUpperCase()}
        </span>
      )}
      <div className="min-w-0">
        <p className="break-words font-semibold text-headingColor">{name}</p>
        <p className="text-[14px] leading-5 [overflow-wrap:anywhere] md:whitespace-nowrap">
          {email}
        </p>
      </div>
    </div>
  );
};

export default AdminTable;
