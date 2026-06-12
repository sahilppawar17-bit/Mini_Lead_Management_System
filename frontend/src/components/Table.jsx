import React from 'react';

const Table = ({ headers, data, currentSort, onSort, renderRow }) => {
  const handleSortClick = (key, sortable) => {
    if (!sortable || !onSort) return;

    let newOrder = 'DESC';
    if (currentSort.sortBy === key) {
      newOrder = currentSort.order === 'ASC' ? 'DESC' : 'ASC';
    } else {
      newOrder = 'ASC';
    }

    onSort(key, newOrder);
  };

  return (
    <div className="table-responsive bg-white rounded shadow-sm border">
      <table className="table table-hover align-middle mb-0">
        <thead className="table-light">
          <tr>
            {headers.map((header) => (
              <th
                key={header.key}
                className={header.sortable ? 'user-select-none cursor-pointer' : ''}
                style={{ cursor: header.sortable ? 'pointer' : 'default' }}
                onClick={() => handleSortClick(header.key, header.sortable)}
              >
                <div className="d-flex align-items-center">
                  {header.label}
                  {header.sortable && onSort && (
                    <span className="ms-1 text-muted">
                      {currentSort.sortBy === header.key ? (
                        currentSort.order === 'ASC' ? (
                          <i className="bi bi-arrow-up-short"></i>
                        ) : (
                          <i className="bi bi-arrow-down-short"></i>
                        )
                      ) : (
                        <i className="bi bi-arrow-down-up" style={{ fontSize: '0.8em', opacity: 0.5 }}></i>
                      )}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={headers.length} className="text-center py-4 text-muted">
                No data available
              </td>
            </tr>
          ) : (
            data.map((item, index) => renderRow(item, index))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
