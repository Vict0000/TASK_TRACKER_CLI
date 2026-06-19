import readline from "node:readline";
import fs from "node:fs";
import process from "node:process";

//Global Constants
const statuses = { t: "Todo", p: "In-progress", d: "Done" };
const jsonDir = "./tasks.json";
const values = process.argv;

//Interface creation
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

switch (values[2]) {
  case "add": {
    //Description is The task Itself
    const description = values[3];

    //Checking if Description Exists and returning back If not
    if (!description) {
      console.error('Usage: node task-cli add "task description"');
      rl.close();
      break;
    }

    try {
      //Check if the JSON exists and Creates one if not
      if (!fs.existsSync(jsonDir)) {
        fs.writeFileSync(jsonDir, "[]", "utf-8");
      }

      //Fetching The data If it exists
      const raw = fs.readFileSync(jsonDir, "utf-8");
      const existingTasks = raw ? JSON.parse(raw) : [];
      const tasks = Array.isArray(existingTasks)
        ? existingTasks
        : existingTasks && typeof existingTasks === "object"
          ? [existingTasks]
          : [];
      //Setting the Next ID
      const nextId =
        tasks.reduce((max, task) => Math.max(max, Number(task.id) || 0), 0) + 1;

      //Setting Date and Data Structure
      const now = new Date();
      const newTask = {
        id: nextId,
        description,
        status: statuses.t,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      };
      //Appending Data to The task Variable
      tasks.push(newTask);
      fs.writeFileSync(jsonDir, JSON.stringify(tasks, null, 2) + "\n", "utf-8");
      console.log(
        `Task added succesfully: (ID: ${newTask.id}) -- ${newTask.description}`,
      );
    } catch (error) {
      console.error("Error:", error);
    }

    rl.close();
    break;
  }
  case "update": {
    //Setting Constants
    const taskId = parseInt(values[3]);
    const description = values[4];
    const now = new Date();

    //Fetching Data

    //!!!!!!!!!!!!!!!!!!REPETITIVE FUNCTION!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
    const raw = fs.readFileSync(jsonDir, "utf-8");
    if (!raw) {
      console.warn("You don't have any tasks to do.");
      rl.close();
      break;
    }
    let oldTasks = JSON.parse(raw);
    if (oldTasks.find((task) => task.id === taskId) === undefined) {
      console.log(`That task doesn't exist.`);
      rl.close();
      break;
    }

    const newTasks = JSON.stringify(
      oldTasks.filter((task) => {
        if (task.id === taskId) {
          task.description = description;
          task.updatedAt = now.toISOString();
        }
        return true;
      }),
      null,
      2,
    );

    //Updating the changes
    try {
      fs.writeFileSync(jsonDir, newTasks, "utf-8");
      console.log(
        `Task (ID: ${taskId}) Updated to: "${description}" Succesfully`,
      );
    } catch (error) {
      console.error("Could'nt update task. Error: ", error);
    }

    rl.close();
    break;
  }
  case "delete": {
    const taskId = parseInt(values[3]);

    const raw = fs.readFileSync(jsonDir, "utf-8");
    if (!raw) {
      console.warn("You don't have any tasks to do.");
      rl.close();
      break;
    }
    const tasksParsed = JSON.parse(raw);
    let taskToDelete = tasksParsed.find((task) => task.id === taskId);
    if (taskToDelete === undefined) {
      console.log(`Task (ID: ${taskId}) doesn't exist.`);
      rl.close();
      break;
    } else {
      const deleteConfirm = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
      });

      rl.pause();
      await deleteConfirm.question(
        `Type "y" to confirm the delete of:
            Task ID:    ${taskToDelete.id}
            Task To-Do: ${taskToDelete.description}
            Type "n" to cancel \n`,
        (answer) => {
          if (answer.toLowerCase() === "y") {
            try {
              const savedTasks = JSON.stringify(
                tasksParsed.filter((task) => {
                  return task.id != taskId;
                }),
                null,
                2,
              );
              fs.writeFileSync(jsonDir, savedTasks, "utf-8");
              console.log(`Task (ID:${taskId}) Deleted Succesfully`);
            } catch (e) {
              console.log(`Couldn't delete task.
                ERROR: ${e}`);
            }
          } else if (answer.toLowerCase() === "n") {
            console.log("returning...");
          } else {
            console.log(`"${answer}" Is not supported`);
          }

          deleteConfirm.close();
          rl.close();
        },
      );

      rl.resume();
    }

    break;
  }
  case "mark-in-progress": {
    const taskId = parseInt(values[3]);
    const now = new Date();
    const raw = fs.readFileSync(jsonDir, "utf-8");
    if (!raw) {
      console.warn("You don't have any tasks to do.");
      rl.close();
      break;
    }
    let taskOld = JSON.parse(raw);
    if (taskOld.find((task) => task.id === taskId) === undefined) {
      console.log(`Task (ID: ${taskId}) doesn't exist.`);
      rl.close();
      break;
    }
    const taskNewState = JSON.stringify(
      taskOld.filter((task) => {
        if (task.id === taskId) {
          task.status = statuses.p;
          task.updatedAt = now.toISOString();
        }
        return true;
      }),
      null,
      2,
    );

    try {
      fs.writeFileSync(jsonDir, taskNewState, "utf-8");
      console.log(`Task changed to "${statuses.p}" succesfully`);
    } catch (e) {
      console.log(`Couldn't change the task status.
        ERROR: ${e}`);
    }

    rl.close();
    break;
  }
  case "mark-done": {
    const taskId = parseInt(values[3]);
    const now = new Date();
    const raw = fs.readFileSync(jsonDir, "utf-8");
    if (!raw) {
      console.warn("You don't have any tasks to do.");
      rl.close();
      break;
    }
    let tasksOld = JSON.parse(raw);
    if (tasksOld.find((task) => task.id === taskId) === undefined) {
      console.log(`Task (ID: ${taskId}) doesn't exist.`);
      rl.close();
      break;
    }

    const tasksNew = JSON.stringify(
      tasksOld.filter((task) => {
        if (task.id === taskId) {
          task.status = statuses.d;
          task.updatedAt = now.toISOString();
        }
        return true;
      }),
      null,
      2,
    );

    try {
      fs.writeFileSync(jsonDir, tasksNew, "utf-8");
      console.log(`The task was updated to "${statuses.d}" Sucessfully.`);
    } catch (e) {
      console.log(`Couldn't update the state of the task.
        ERROR: ${e}`);
    }

    rl.close();
    break;
  }
  case "list": {
    const statusQuery =
      String(values[3]).charAt(0).toUpperCase() + String(values[3]).slice(1);
    const raw = fs.readFileSync(jsonDir, "utf-8");
    const tasks = JSON.parse(raw);

    switch (statusQuery) {
      case "Undefined": {
        console.log(`
        
        Showing all tasks:`);
        tasks.forEach((task) => {
          console.log(`
          ID: ${task.id}
          Description: ${task.description}
          Creation Date: ${task.createdAt}
          Last Modification: ${task.updatedAt}
          `);
        });

        rl.close();
        break;
      }
      case "Todo":
      case "In-progress":
      case "Done": {
        const tasksQueried = tasks.filter(task => task.status.toLowerCase() === statusQuery.toLowerCase())

        console.log(`
        
        Showing Tasks with Status of "${statusQuery}":`);
        tasksQueried.forEach((task) => {
          console.log(`
          ID: ${task.id}
          Description: ${task.description}
          Creation Date: ${task.createdAt}
          Last Modification: ${task.updatedAt}
          `);
        });

        rl.close();
        break;
      }
      default:
        console.log(`<${statusQuery}> Is not a valid status.`);
        rl.close();
        break;
    }

    rl.close();
    break;
  }
  case "help":{
    console.log(`All commands start with "task-cli".
      
      =======================================COMMANDS=======================================
      
      add <"Task">                            Adds new task
      update <ID number> <"New task text">    Updates a task description
      delete <ID number>                      Deletes a task
      mark-in-progress <ID number>            Changes the status of a task to "In-Progress"
      mark-done <ID number>                   Changes the status of a task to "Done"
      list <"todo">                           Lists all tasks with status of "Todo"
      list <"in-progress">                    Lists all tasks with status of "In-Progress"
      list <"done">                           Lists all tasks with status of "Done"
      list                                    Lists all tasks
      `)

    rl.close()
    break
  }
  default:
    console.warn(`${values[2]} Its not a command`);
    rl.close();
    break;
}
