//-----------------------------------------------
//
//	This file is part of the Siv3D Engine.
//
//	Copyright (c) 2008-2026 Ryo Suzuki
//	Copyright (c) 2016-2026 OpenSiv3D Project
//
//	Licensed under the MIT License.
//
//-----------------------------------------------

# include <fstream>
# include "ChildProcessDetail.hpp"

namespace s3d
{
	ChildProcess::ChildProcessDetail::ChildProcessDetail() {}

	ChildProcess::ChildProcessDetail::ChildProcessDetail(const FilePathView, const Array<String>&, const ChildProcessPipe)
	{
		// Not supported
	}

	ChildProcess::ChildProcessDetail::~ChildProcessDetail() {}

	bool ChildProcess::ChildProcessDetail::isValid() const
	{
		return false;
	}

	bool ChildProcess::ChildProcessDetail::isRunning()
	{
		return false;
	}

	void ChildProcess::ChildProcessDetail::wait()
	{
	}

	void ChildProcess::ChildProcessDetail::terminate()
	{
	}

	Optional<int32> ChildProcess::ChildProcessDetail::getExitCode()
	{
		return none;
	}

	std::istream& ChildProcess::ChildProcessDetail::istream()
	{
		static std::ifstream dummy;
		return dummy;
	}

	std::ostream& ChildProcess::ChildProcessDetail::ostream()
	{
		static std::ofstream dummy;
		return dummy;
	}
}
