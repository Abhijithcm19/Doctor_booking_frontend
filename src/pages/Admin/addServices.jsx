import { useRef, useState } from "react";
import { toast } from "react-toastify";
import adminApi from "../../utils/adminApi";
import useAdminList from "../../hooks/useAdminList";
import AdminTable, { TableButton } from "../../componets/Admin/AdminTable";

const EMPTY = { name: "", discription: "" };
const FIELD =
  "mt-1 w-full border-b border-solid border-[#0066ff61] bg-transparent py-2.5 text-[16px] font-normal leading-7 text-headingColor placeholder:text-textColor focus:border-primaryColor focus:outline-none";

const AddServices = () => {
  const { rows, status, reload } = useAdminList("/services");
  const [formData, setFormData] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const nameInput = useRef(null);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const startEditing = ({ _id, name, discription }) => {
    setEditingId(_id);
    setFormData({ name, discription });
    nameInput.current.focus();
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData(EMPTY);
  };

  const submitHandler = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      if (editingId) {
        await adminApi.put(`/services/${editingId}`, formData);
      } else {
        await adminApi.post("/services", { ...formData, isBlocked: false });
      }
      toast.success(`Service ${editingId ? "updated" : "added"} successfully`);
      resetForm();
      await reload();
    } catch (error) {
      console.error("Error saving service:", error);
      toast.error("Could not save the service. Is the name already used?");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      label: "Service",
      render: ({ name }) => (
        <span className="font-semibold text-headingColor">{name}</span>
      ),
    },
    {
      label: "Description",
      render: ({ discription }) => (
        <p className="max-w-[60ch] break-words">{discription}</p>
      ),
    },
    {
      label: "Action",
      action: true,
      render: (service) => (
        <TableButton onClick={() => startEditing(service)}>Edit</TableButton>
      ),
    },
  ];

  return (
    <>
      <form
        onSubmit={submitHandler}
        className="mb-10 grid gap-5 bg-[#f2f7ff] p-5 lg:grid-cols-[1fr_2fr_auto] lg:items-end"
      >
        <label className="font-semibold text-headingColor">
          {editingId ? "Edit service name" : "New service name"}
          <input
            ref={nameInput}
            name="name"
            required
            placeholder="Cardiology"
            value={formData.name}
            onChange={handleInputChange}
            className={FIELD}
          />
        </label>
        <label className="font-semibold text-headingColor">
          Description
          <input
            name="discription"
            required
            placeholder="What patients can get treated"
            value={formData.discription}
            onChange={handleInputChange}
            className={FIELD}
          />
        </label>
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="min-h-[44px] whitespace-nowrap rounded bg-primaryColor px-6 font-semibold text-white hover:bg-[#0052cc] disabled:opacity-50"
          >
            {editingId ? "Save changes" : "Add service"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="min-h-[44px] px-2 font-semibold text-textColor hover:text-headingColor"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <AdminTable
        title="Services"
        noun="services"
        columns={columns}
        rows={rows}
        status={status}
        searchText={({ name, discription }) => `${name} ${discription}`}
      />
    </>
  );
};

export default AddServices;
