import {
  deleteTask,
  //  updateTask,
  createTask,
  updateTaskPartially
} from "../services/taskService";
import {
  createTeamTask,
  deleteTeamTask,
  updateTeamTask,
  getTeamMembers
} from "@/services/teamApiService";
import { useEffect, useState } from "react";

// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";

import { Button } from "@/components/ui/button";
import { showToast } from "@/lib/utils/toast";
import { TFConfirmModal } from "./common/modals";
import TFCommonModal from "./common/modals/TFCommonModal";
import {TFTable} from "./common/TFTable";
import TFSelect from "./common/TFSelect";
import { DropdownMenu,
         DropdownMenuContent,
         DropdownMenuItem,
         DropdownMenuTrigger } from "./ui/dropdown-menu";
import { MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import TaskForm from "./TaskForm";
import { TableCell, TableRow } from "./ui/table";
import { Input } from "./ui/input";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useWorkspace } from "@/context/WorkSpaceContext";

function TaskList({ 
  tasks,
  visibleCoumns,
  reloadTasks,
  loading,
  setTasks,
  searchEmpty
}) {
console.log("tsks:",tasks);
// console.log("selectedTeam:",selectedTeam);
  const [open, setOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  const [deletingId, setDeletingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const [editingTask, setEditingTask] = useState(null);
  const [editOpen, setEditOpen] = useState(false);

  const [isAddingTask, setIsAddingTask] = useState(false);
  const [quickTaskTitle, setQuickTaskTitle] = useState("");

  const [teamMembers, setTeamMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
console.log("teamMembers:",teamMembers);
  const { selectedTeam } = useWorkspace();
 
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const TypeOptions = [{ label: "Feature", value: "Feature" },
                       { label: "Quality", value: "Quality" },
                       { label: "Bug", value: "Bug" },
                       { label: "Test", value: "Test" },
                      ];
  const PriorityOptions = [{ label: "Best Effort", value: "best-effort" },
                           { label: "Low", value: "low" },
                           { label: "Medium", value: "medium" },
                           { label: "High", value: "high" },
                           { label: "Critical", value: "critical" },
                      ];
  const StatusOptions = [{ label: "To Do", value: "todo" },
                         { label: "In Progress", value: "in-progress" },
                         { label: "On Testing", value: "on-testing" },
                         { label: "Pending", value: "pending" },
                         { label: "Hold", value: "hold" },
                         { label: "Completed", value: "completed" },
                      ];

  useEffect(() => {
    if (!selectedTeam) {
      setTeamMembers([]);
      return;
    }

    let isActive = true;

    const fetchMembers = async () => {
      try {
        setLoadingMembers(true);

        const members = await getTeamMembers(selectedTeam);
        console.log("Fetched team members:", members);
        if (isActive) {
          setTeamMembers(Array.isArray(members) ? members : members?.members || []);
        }
      } catch (error) {
        if (isActive) {
          console.error("Failed to fetch team members:", error);
          setTeamMembers([]);
        }
      } finally {
        if (isActive) {
          setLoadingMembers(false);
        }
      }
    };

    fetchMembers();

    return () => {
      isActive = false;
    };
  }, [selectedTeam]);

  const handleTaskFieldChange = (id, field, value) => {
  setUpdatingId(id);

    const promise = selectedTeam ?
      updateTeamTask(selectedTeam, id, { [field]: value }) :
      updateTaskPartially(id, {
        [field]: value,
      });

  showToast.promise(promise, {
    loading: "Updating task...",

    success: (updatedTask) => {
      setTasks((prevTasks) =>
        prevTasks.map((task) =>
          task._id === updatedTask._id
            ? { ...task, ...updatedTask}
            : task
        )
      );

      setUpdatingId(null);

      return "Task updated successfully";
    },

    error: (err) => {
      setUpdatingId(null);
console.error("Update Eror",err)
      return (
        err?.response?.data?.message ||
        "Failed to update task"
      );
    },
  });
};
  
  // ----------------------------------
  // Update Task Status
  // ----------------------------------

  const handleStatusChange = (id, newStatus) => {
  handleTaskFieldChange(id, "status", newStatus);
};

  const handleEdit = (task) => {
    setEditingTask(task);
    setEditOpen(true);
  }

  
  const handleTypeChange = (id, newType) => {
  handleTaskFieldChange(id, "type", newType);
};

  

  const handlePriorityChange = (id, newPriority) => {
  handleTaskFieldChange(id, "priority", newPriority);
};

  const handleOwnerChange = (id, newOwner) => {
  handleTaskFieldChange(id, "assignedTo", newOwner || null);
}

  

  // ----------------------------------
  // Update Task
  // ----------------------------------
  // const handleUpdate = (id, updatedData) => {
  //   setUpdatingId(id);

  // }

  // ----------------------------------
  // Delete Task
  // ----------------------------------
  const handleDelete = (id) => {
    setDeletingId(id);

    const promise = selectedTeam ? deleteTeamTask(selectedTeam, id) : deleteTask(id);

    showToast.promise(promise, {
      loading: "Deleting task...",

      success: () => {
        reloadTasks();
        setDeletingId(null);

        return "Task deleted successfully";
      },

      error: (err) => {
        setDeletingId(null);

        return (
          err?.response?.data?.message ||
          "Failed to delete task"
        );
      },
    });
  };

  // ----------------------------------
  // Confirm Delete
  // ----------------------------------
  const confirmDelete = () => {
    if (!selectedTaskId) return;

    handleDelete(selectedTaskId);

    setOpen(false);
    setSelectedTaskId(null);
  };

  const handleQuickAddTask=() => {
    setIsAddingTask(true);
  };

  const handleQuickAddSubmit = async (e) => {
    if (e.key !== "Enter") return;

    const title = quickTaskTitle.trim();

    if(!title) return;

    try {
      if(selectedTeam){
        await createTeamTask(selectedTeam, { title }); // title: title
      } else {
      await createTask({ title }); // title: title
      }

      setQuickTaskTitle("");
      setIsAddingTask(false);
      

      // refresh tasks here
      reloadTasks();
      showToast.success("New Task Added");
    } catch (err) {
      console.error("Failed to create task:", err);
      showToast.error("Failed to create task");
    }

  }

  // ----------------------------------
  // Loading State
  // ----------------------------------
  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="p-4 bg-stone-200 dark:bg-zinc-400 animate-pulse rounded-md h-20"
          />
        ))}
      </div>
    );
  }

  // ----------------------------------
  // Table Columns
  // ----------------------------------
  const columns = [
    {
      key: "title",
      header: "Title",
    },

    {
      key: "description",
      header: "Description",
      hidden: visibleCoumns?.description,
    },

    {
      key: "type",
      header: "Type",

      // render: (task) => task.type || "-",
      render: (task) => (
        <TFSelect
          value={task?.type}
          onValueChange={
            (value) => handleTypeChange(task?._id, value)
          }
          disabled={updatingId === task._id}
          options={TypeOptions}
        />
      ),
      hidden: visibleCoumns?.type,
    },

    {
      key: "priority",
      header: "Priority",

      // render: (task) => task.priority || "-",
      render: (task) => (
        <TFSelect
          value={task?.priority}
          onValueChange={(value) =>{
            handlePriorityChange(task?._id, value)
          }}
          disabled={updatingId === task._id}
          options={PriorityOptions}
        />
      ),
    },

    {
      key: "status",
      header: "Status",

      render: (task) => (
        <TFSelect 
          value={task?.status}
          onValueChange={(value) =>{
            handleStatusChange(task?._id, value)
          }}
          disabled={updatingId === task._id}
          options={StatusOptions}
        />
      ),
    },

    {
  key: "owner",
  header: "Owner",
  render: (task) => (
    <TFSelect
      value={String(task?.assignedTo?._id || "")}
      onValueChange={(value) =>
        handleOwnerChange(task._id, value)
      }
      placeholder="Assign someone"
      options={teamMembers.map((member) => ({
        label: member?.user?.name,
        value: String(member?.user?._id),
      }))}
      valueClassName="font-medium italic"
      triggerClassName="data-placeholder:italic data-placeholder:font-light data-placeholder:text-sm"
    />
  ),
},

    {
  key: "actions",
  header: "Actions",

  render: (task) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">

        <DropdownMenuItem
          onClick={() => handleEdit(task)}
        >
          <Pencil className="mr-2 h-4 w-4" />
          Update
        </DropdownMenuItem>

        <DropdownMenuItem
          className="text-red-600 focus:text-red-600"
          onClick={() => {
            setSelectedTaskId(task._id);
            setOpen(true);
          }}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </DropdownMenuItem>

      </DropdownMenuContent>
    </DropdownMenu>
  ),
},
  ];

  // ----------------------------------
  // Render
  // ----------------------------------
  return (
    <div className="space-y-4 w-0 min-w-full">

      <h3 className="text-base sm:text-lg font-semibold">
        Task List
      </h3>

      <TFTable
        columns={columns}
        data={tasks}
        getRowKey={(task) => task._id}
        emptyMessage={searchEmpty ? "There is no such task 👻" : "No tasks yet. Create one 🚀"}
      // customizing stlyes :
          tableClassName="rounded-lg shadow-sm min-w-[720px] sm:min-w-0"
          // header:
            headerClassName="bg-stone-400 dark:bg-zinc-800"
        headerRowClassName="hover:bg-stone-500 dark:hover:bg-zinc-900"
        headerCellClassName="text-slate-200 hover:text-slate-50"
        //
        bodyClassName="dark:bg-zinc-600"
        rowClassName="text-gray-800 dark:text-zinc-300"
        renderAddRow={(visibleColumns) => (
          <TableRow className="hover:bg-transparent">
            <TableCell
              colSpan={visibleColumns.length}
              className="p-0 cursor-pointer"
              onClick={handleQuickAddTask}
            >
              { !isAddingTask ? (
              <div className="items-center gap-2 p-1">
                <div
                title="Instant task creation"
                  className="
                          flex items-center gap-3
                          py-2 px-4
                          border border-transparent
                          rounded-md
                          transition-colors
                          hover:border-border dark:hover:border-zinc-300
                        "
                >
                  <Plus className="h-4 w-4" />
                    <span>Add task</span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-7 mx-1 my-2">
                  <Input
                    autoFocus
                    value={quickTaskTitle}
                    onChange={(e) => setQuickTaskTitle(e.target.value)}
                      onKeyDown={handleQuickAddSubmit}
                      enterKeyHint="done"
                      // onBlur={() => setIsAddingTask(false)}
                      placeholder="Enter task title..."
                      className="w-full bg-transparent outline-none
                                border-none
                              placeholder:text-slate-500
                              dark:placeholder:text-zinc-300
                                placeholder:font-medium
                                col-span-1
                                sm:col-span-2
                                "
                    /> 
                   { 
                    quickTaskTitle.length > 0 ?
                   (<p className="sm:col-span-5 p-2 text-orange-800 dark:text-orange-300 animate-pulse">
                      {isDesktop ? "Click" : "Press"} <span className="text-orange-950 dark:text-orange-500 font-semibold">'{isDesktop ? "Enter Key" : "Done"}'</span>  to add the Task
                      <span className="text-red-600">*</span>
                    </p>)
                  : <></>
                  }
                  </div>
              )
              }
            </TableCell>


            {/* other cells */}
          </TableRow>
        )}
      />

      <TFConfirmModal
        open={open}
        onOpenChange={setOpen}
        title="Delete Task?"
        description="This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDelete}
      />

      <TFCommonModal
        // no trigger needed
        open={editOpen}
        onOpenChange={setEditOpen}
      >
        <TaskForm 
          task={editingTask}
          selectedTeam={selectedTeam}
          onSuccess={ () =>
            {
              reloadTasks();
              setEditOpen(false)
            }
          }
        onClose={()=> setEditOpen(false)}
        />
      </TFCommonModal>

    </div>
  );
}

export default TaskList;