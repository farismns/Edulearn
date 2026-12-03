import {
  getAllStudents,
  getStudentById,
  addStudent,
  editStudent,
  removeStudent,
} from "./student.service.js";

const isValidStudentId = (id) => {
  if (!/^\d+$/.test(id)) return false;
  const studentId = BigInt(id);
  return studentId > 0n && studentId <= 9223372036854775807n;
};

const isRequestBody = (body) =>
  body !== null && typeof body === "object" && !Array.isArray(body);

const isValidStudentField = (field, value) => {
  if (field === "full_name") {
    return (
      typeof value === "string" &&
      value.trim().length > 0 &&
      value.trim().length <= 150
    );
  }

  if (field === "education_level") {
    return (
      typeof value === "string" &&
      value.trim().length > 0 &&
      value.trim().length <= 30
    );
  }

  return field === "status" && ["active", "inactive"].includes(value);
};

export const createStudent = async (req, res, next) => {
  try {
    if (!isRequestBody(req.body)) {
      return res.status(400).json({
        success: false,
        message: "A valid request body is required.",
      });
    }

    const { full_name, education_level } = req.body;

    if (
      !isValidStudentField("full_name", full_name) ||
      !isValidStudentField("education_level", education_level) ||
      Object.keys(req.body).some(
        (field) => !["full_name", "education_level"].includes(field),
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid full_name and education_level are required.",
      });
    }

    const student = await addStudent({
      full_name: full_name.trim(),
      education_level: education_level.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Student created successfully.",
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

export const getStudents = async (req, res, next) => {
  try {
    const search = req.query.search ?? "";
    const status = req.query.status ?? "all";
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 5);

    if (
      typeof search !== "string" ||
      search.trim().length > 150 ||
      !["all", "active", "inactive"].includes(status) ||
      !Number.isSafeInteger(page) ||
      page < 1 ||
      ![5, 10].includes(limit) ||
      !Number.isSafeInteger((page - 1) * limit)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid status or pagination parameters.",
      });
    }

    const result = await getAllStudents({
      search: search.trim(),
      status,
      limit,
      offset: (page - 1) * limit,
    });

    return res.status(200).json({
      success: true,
      data: {
        students: result.students,
        pagination: {
          page,
          limit,
          total: result.total,
          totalPages: Math.ceil(result.total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getStudent = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidStudentId(id)) {
      return res.status(400).json({
        success: false,
        message: "Student ID must be a positive integer.",
      });
    }

    const student = await getStudentById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

export const updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isRequestBody(req.body)) {
      return res.status(400).json({
        success: false,
        message: "A valid request body is required.",
      });
    }

    const studentData = { ...req.body };
    const allowedFields = ["full_name", "education_level", "status"];

    if (!isValidStudentId(id)) {
      return res.status(400).json({
        success: false,
        message: "Student ID must be a positive integer.",
      });
    }

    const fields = Object.keys(studentData);
    if (
      fields.length === 0 ||
      fields.some(
        (field) =>
          !allowedFields.includes(field) ||
          !isValidStudentField(field, studentData[field]),
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide valid student fields to update.",
      });
    }

    for (const field of ["full_name", "education_level"]) {
      if (studentData[field] !== undefined) {
        studentData[field] = studentData[field].trim();
      }
    }

    const student = await editStudent(id, studentData);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student updated successfully.",
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidStudentId(id)) {
      return res.status(400).json({
        success: false,
        message: "Student ID must be a positive integer.",
      });
    }

    const student = await removeStudent(id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student deleted successfully.",
      data: student,
    });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(409).json({
        success: false,
        message: "Student cannot be deleted while related records exist.",
      });
    }

    return next(error);
  }
};
