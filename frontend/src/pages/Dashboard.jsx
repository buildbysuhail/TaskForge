import { useEffect, useRef, useState } from "react";
// import TaskForm from "../components/TaskForm.jsx";
import TaskList from "../components/TaskList.jsx";
import {
  getTasks,
  // createTask 
} from "../services/taskService.js";
import { Button } from "@/components/ui/button.jsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs.jsx";
// import { useNavigate } from "react-router-dom";
import FeatureUnderDevelopment from "./FeatureUnderDev.jsx";
import {
  Activity, ArrowDownUp, ArrowUpDown, ChevronDown, ChevronUp, ClipboardCheck, EyeOff, LayoutList,
  Proportions,
  Search, SearchIcon, SquareKanban,
} from "lucide-react";
import TFSelect from "@/components/common/TFSelect.jsx";
import TFCommonDrawer from "@/components/common/TFCommonDrawer.jsx";
import CreateTask from "./CreateTask.jsx";
import { Input } from "@/components/ui/input.jsx";
import TFInput from "@/components/common/TFInput.jsx";
import TFKanbanBoard from "@/components/common/kanban/TFKanbanBoard.jsx";
import useLocalStorage from "@/hooks/useLocalStorage.js";
import useSoundEffects from "@/hooks/useSoundEffects.js";
import { showToast } from "@/lib/utils/toast.js";
import { TFDropdown } from "@/components/common/TFDropdown.jsx";
import CompletedTasks from "@/components/dashboard/CompletedTasks.jsx";
import TeamSelector from "@/components/teams/TeamSelector.jsx";
import { getTeamTasks } from "@/services/teamApiService.js";
import { useWorkspace } from "@/context/WorkSpaceContext.jsx";

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [showTaskFrm, setShowTaskFrm] = useState(false);
  const [loading, setLoading] = useState(false);
  // const [selectedTeam, setSelectedTeam] = useState(null);
  
  // const [activeTab, setActiveTab] = useState("backlog");
  // const [useSelectView, setUseSelectView] = useState(false); // adjust however you want
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  

  const { selectedTeam } = useWorkspace();

  const [activeTab, setActiveTab] = useLocalStorage(
    "TF-active-Tab",
    "backlog"
  );
  const [useSelectView, setUseSelectView] = useLocalStorage(
    "TF-Select-view",
    false
  );
  const [sorted, setSorted] = useLocalStorage(
    "TF-sorted-tasks",
    false
  )

  const [columnVisibility, setColumnVisibility] = useLocalStorage(
    "TF-visible-columns",
    {
      title: true,
      description: false,
      type: false,
    }
  )

  const { playTabClick } = useSoundEffects();

// console.log(columnVisibility, "columnVisibilityyyyyy")
  const searchInputRef = useRef(null);
  // const navigate = useNavigate();
  // console.log(LayoutList, "layoutListttttt")
  const tabItems = [
    { label: "Backlog", value: "backlog", icon: LayoutList },
    { label: "Kanban", value: "kanban", icon: SquareKanban },
    { label: "Completed Tasks", value: "completed-tasks", icon: ClipboardCheck },
    { label: "Active Sprints", value: "active-sprints", icon: Activity },
    { label: "Report", value: "report", icon: Proportions },
  ]

  const loadTasks = async () => {
    try {
      setLoading(true);

      const data = selectedTeam
        ? await getTeamTasks(selectedTeam, search)
        : await getTasks({ search });

      setTasks(data);

    } catch (error) {
      console.error("Error fetching tasks:", error);
      showToast.error("Failed to load tasks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  if (showSearch) {
    searchInputRef.current?.focus();
  }
}, [showSearch]);

  useEffect(() => {
    // Debouncing
    const timer =setTimeout(()=> {
      loadTasks();
    }, 600);

    return ()=>clearTimeout(timer);

  }, [search, selectedTeam]);

  //   const handleAddTask = (newTask) => {
  //   setTasks((prevTasks) => [...prevTasks, newTask]);
  // };

  const handleTabChange = (value) => {
  setActiveTab(value);
  playTabClick();
};

  const sortedTasks = [...tasks].reverse();

  return (
    <div className="min-h-full select-none">
      <h2 className="text-[20px] font-semibold text-start mb-4">Dashboard</h2>

      <Tabs
        // defaultValue="backlog" 
        value={activeTab}
        onValueChange={handleTabChange}
        className="w-full mx-auto justify-center items-center flex flex-col gap-2 p-1 sm:p-4 rounded-lg shadow-sm"
        // onClick={playTabClick}
      >


        {useSelectView &&
          <div className="w-full border-b-4 border-stone-400 dark:border-slate-800 flex justify-center">
            <TabsList variant="line" className="w-full sm:w-[60%] mb-0 pb-[2px] overflow-y-hidden overflow-x-auto justify-start sm:justify-center">
              {tabItems.map((t) => (
                <TabsTrigger key={t.value} value={t.value} className={"tf-condensed text-xs sm:text-[18px] font-bold shrink-0 whitespace-nowrap"}>
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        }

        <div className="rounded-lg py-3 px-2 sm:py-5 sm:px-8 flex justify-between gap-2 w-full items-start sm:items-center">
          <div className="flex flex-wrap items-center min-w-0 flex-1 gap-2 sm:gap-3">
            {/* <TeamSelector 
              selectedTeam={selectedTeam}
              onTeamChange={setSelectedTeam}
            /> */}

            {!useSelectView && // border-slate-400 removed for default theme
              <div className="w-full sm:w-auto sm:border-r sm:pe-[13px]">
                <TFSelect
                  value={activeTab}
                  onValueChange={handleTabChange}
                  options={tabItems.map((t) => ({ value: t.value, label: t.label, icon: t.icon }))}
                  className="w-full sm:w-[180px]" // removed mx-auto
                  valueClassName="text-center w-full font-bold"
                  contentClassName="font-medium w-full sm:w-[180px] bg-stone-200 dark:bg-zinc-700"
                  triggerClassName="h-9 py-[17px]"
                  align="start"
                  sideOffset={4}
                />
              </div>
            }

            {/* <Button
              className="bg-blue-900 rounded-md w-14 h-9"
              onClick={() => navigate("/create-task")}
              title="Create New Task"
            >
              New
            </Button> */}
            <TFCommonDrawer
              open={showTaskFrm}
              onOpenChange={setShowTaskFrm}
              trigger={<Button className="bg-green-800 hover:bg-green-900 sm:bg-blue-800 sm:hover:bg-blue-900 text-white rounded-md w-14 h-9">
                New
              </Button>}
              title={"New Task"}
              titleClassName="font-bold text-left md:text-center"

              description={"Create and organize a task for your project."}
              descriClassName="text-left md:text-center text-gray-600"

              footer={
                <Button
                  type="submit"
                  form="create-task-form"
                  // disabled={formLoading}
                  className="w-full h-12 rounded-lg active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed text-base"
                >
                  {/* <span className="flex items-center justify-center gap-2">
                {formLoading && <Loader2 size={16} className="animate-spin" />}
                {formLoading ? "Adding Task..." : "Add Task"}
              </span> */}
                  Add Task
                </Button>
              }
              showCloseButton={true}
            >
              <CreateTask 
              onClose={() => setShowTaskFrm(false)}
              onAdd={loadTasks}
              selectedTeam={selectedTeam}
              />
            </TFCommonDrawer>

            <Button
              variant="outline"
              className="bg-inherit border-2 border-slate-800 hover:bg-gray-500 dark:hover:bg-slate-800 hover:text-white rounded-md w-23 h-9 cursor-not-allowed"
              onClick={()=> showToast.error("Feature under development")}
              title="under dev"
            >
              Create Sprint
            </Button>

            <div className="relative flex items-center h-9">
              <Button
                className={`bg-inherit text-black dark:text-white hover:text-white rounded-md w-23 h-9 transition-all duration-300 ease-in-out ${showSearch ? "opacity-0 w-0 px-0 overflow-hidden pointer-events-none" : "opacity-100"
                  }`}
                title="Search Tasks"
                onClick={() => setShowSearch(true)}
              >
                <Search />
                Search
              </Button>

              <div
                className={`transition-all duration-300 ease-in-out overflow-hidden ${showSearch ? "opacity-100 w-[160px] sm:w-[200px] ml-2" : "opacity-0 w-0 ml-0 pointer-events-none"
                  }`}
              >
                <TFInput
                inputRef={searchInputRef}
                  autoFocus={showSearch}
                  size="lg"
                  onBlur={() => setShowSearch(false)}
                  closeBtn= {search.length !==0 }
                  onClose={()=>setSearch("")}
                  value={search}
                  icon={SearchIcon}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search..."
                  className="w-full h-[35px] rounded-md focus-visible:border-blue-600 dark:focus-visible:border-blue-700"
                />
              </div>
            </div>

            <Button className="bg-inherit text-black dark:text-white hover:text-white rounded-md w-23 h-9"
              title={sorted ? "Show oldest tasks first" : "Show newest tasks first"}
                  onClick={()=>{
                    setSorted((s) => !s)
                    showToast.info("Tasks have Sorted")
                  }}
            >
              { sorted ? <ArrowDownUp /> : <ArrowUpDown />}
              Sort
            </Button>

            <TFDropdown
              trigger={
                <Button className="bg-inherit text-black dark:text-white hover:text-white rounded-md w-23 h-9">
                  <EyeOff />
                  Hidden Columns
                </Button>
              }
              label="Table Columns"
              items={[ // columns in the table that can be toggled for visibility
                // { key: "title", label: "Title" },
                { key: "description", label: "Description" },
                { key: "type", label: "Type" },
                // { key: "priority", label: "Priority" },
                // { key: "status", label: "Status" },
                // { key: "owner", label: "Owner" },
                // { key: "actions", label: "Actions" },
              ]}
              values={columnVisibility}
              
              showApplyButton= {true}
              applyButtonLabel="Apply"
              onValueChange={(key, checked) =>
                setColumnVisibility((prev) => ({
                  ...prev,
                  [key]: checked,
                }))
              }
            />
          </div>

          <button
            className="shrink-0 h-9 w-9 flex items-center justify-center"
            title={useSelectView ? "Collapse" : "Expand"}
            onClick={() =>{ 
              setUseSelectView((b) => !b)
              showToast.info(
                useSelectView ? "View collapsed." : "View expanded."
              )
            }}
          >
            {useSelectView ?
              <ChevronUp /> : <ChevronDown />
            }
          </button>
        </div>

        {/* All Tasks tab */}
        <TabsContent value="backlog" className="w-full flex flex-col gap-4">

          <div className=" rounded-lg p-1 sm:p-5 overflow-x-auto">
            <TaskList
              tasks={sorted ? sortedTasks : tasks}
              visibleCoumns={columnVisibility}
              reloadTasks={loadTasks}
              loading={loading}
              setTasks={setTasks}
              searchEmpty={!!search.length}
              // selectedTeam={selectedTeam}
            />
          </div>

        </TabsContent>

        {/* Kanban tab */}
        <TabsContent value="kanban" className="w-full">
          <div className="p-1 sm:p-5 overflow-x-auto">
            {/* <FeatureUnderDevelopment featureName={"Kanban"} /> */}
            <TFKanbanBoard tasks={tasks} reloadTasks={loadTasks} />
          </div>
        </TabsContent>

        {/* Completed Tasks tab */}
        <TabsContent value="completed-tasks" className="w-full">
          <div className="p-1 sm:p-5 overflow-x-auto">
            {/* <FeatureUnderDevelopment featureName={"Completed Tasks"} /> */}
            <CompletedTasks tasks={tasks} />
          </div>
        </TabsContent>
        <TabsContent value="active-sprints" className="w-full">
          <div className="p-1 sm:p-5 overflow-x-auto">
            <FeatureUnderDevelopment featureName={"Active Sprints"} />
          </div>
        </TabsContent>
        <TabsContent value="report" className="w-full">
          <div className="p-1 sm:p-5 overflow-x-auto">
            <FeatureUnderDevelopment featureName={"Report"} />
          </div>
        </TabsContent>

      </Tabs>
      {/* <div className="bg-gray-300 rounded-sm p-5">
        <Button 
        className="bg-blue-900" 
        // onClick={() => setShowTaskFrm(true)}
        onClick={() => navigate("/create-task")}
        // variant="ghost"
        title="Create New Task"
        >
          New
        </Button>

        {showTaskFrm && (
          <TaskForm
            onAdd={handleAddTask}
            onClose={() => setShowTaskFrm(false)}
          />
        )}
      </div>
      <div className="bg-green-50 rounded-sm p-5">
        <TaskList tasks={tasks} reloadTasks={loadTasks} loading={loading} />
      </div> */}
    </div>
  );
}

export default Dashboard;
